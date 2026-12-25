import { readdirSync, readFileSync } from 'node:fs'
import { parseSync } from 'vite'

type Syntax = Readonly<{ type: string; start: number }> & Readonly<Record<string, unknown>>
type Source = Readonly<{
  functions: Map<string, Syntax>
  constants: Array<Readonly<{ name: string; value: Syntax; owner: Syntax | undefined }>>
  calls: Array<Syntax>
}>
type Site = Readonly<{ source: Source; owners: ReadonlyArray<Syntax> }>

/** Stands for a value the source fills in at run time, such as a Node's name. */
export const HOLE = '\u0000'

const isSyntax = (value: unknown): value is Syntax =>
  typeof value === 'object' && value !== null && typeof (value as Syntax).type === 'string'

const isFunction = (node: Syntax): boolean =>
  node.type === 'ArrowFunctionExpression' ||
  node.type === 'FunctionExpression' ||
  node.type === 'FunctionDeclaration'

const walk = (
  node: Syntax,
  owners: ReadonlyArray<Syntax>,
  visit: (node: Syntax, owners: ReadonlyArray<Syntax>) => void,
): void => {
  visit(node, owners)
  const inside = isFunction(node) ? [...owners, node] : owners
  for (const value of Object.values(node))
    for (const child of Array.isArray(value) ? value : [value])
      if (isSyntax(child)) walk(child, inside, visit)
}

const nameOf = (node: unknown): string | undefined =>
  isSyntax(node) && node.type === 'Identifier' ? (node.name as string) : undefined

const calleeOf = (call: Syntax): string | undefined => {
  const callee = call.callee as Syntax
  return callee.type === 'MemberExpression' ? nameOf(callee.property) : nameOf(callee)
}

const propertyOf = (node: unknown, name: string): Syntax | undefined =>
  isSyntax(node) && node.type === 'ObjectExpression'
    ? ((node.properties as ReadonlyArray<Syntax>).find((entry) => nameOf(entry.key) === name)
        ?.value as Syntax | undefined)
    : undefined

const returnsOf = (target: Syntax): ReadonlyArray<Syntax> => {
  const body = target.body as Syntax
  if (body.type !== 'BlockStatement') return [body]
  const found: Array<Syntax> = []
  walk(body, [], (node, owners) => {
    if (node.type === 'ReturnStatement' && owners.length === 0 && isSyntax(node.argument))
      found.push(node.argument)
  })
  return found
}

export type Texts = Readonly<{
  /** Each text a refusal can carry, with `HOLE` for each value filled in at run time. */
  reasons: ReadonlySet<string>
  /** Each name a refusal can carry that the source spells out, such as `A runbook`. */
  names: ReadonlySet<string>
}>

/** Reads every refusal in the TypeScript files under `roots`, through helpers and wrappers. */
export const refusalTexts = (roots: ReadonlyArray<string>): Texts => {
  const sites = new Map<Syntax, Site>()
  const sources: Array<Source> = []
  const written: Array<Syntax | undefined> = []
  const files = roots.flatMap((root) =>
    readdirSync(root, { recursive: true, encoding: 'utf8' }).map((file) => `${root}/${file}`),
  )
  for (const file of files) {
    if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue
    const source: Source = { functions: new Map(), constants: [], calls: [] }
    const { program } = parseSync(file, readFileSync(file, 'utf8'), {
      preserveParens: false,
    })
    walk(program as unknown as Syntax, [], (node, owners) => {
      sites.set(node, { source, owners })
      if (node.type === 'CallExpression') source.calls.push(node)
      if (node.type === 'CallExpression' && calleeOf(node) === 'NotAllowed')
        written.push(propertyOf((node.arguments as Array<Syntax>)[0], 'reason'))
      if (propertyOf(node, '_tag')?.value === 'NotAllowed') written.push(propertyOf(node, 'reason'))
      // A Challenge rule returns its refusal, and `beginRun` passes it on.
      if (nameOf(node.key) === 'rule' && isSyntax(node.value) && isFunction(node.value))
        written.push(...returnsOf(node.value))
      const name = nameOf(node.id)
      if (name === undefined) return
      const value = node.type === 'VariableDeclarator' ? node.init : node
      if (!isSyntax(value)) return
      if (isFunction(value)) source.functions.set(name, value)
      else if (node.type === 'VariableDeclarator')
        source.constants.push({ name, value, owner: owners.at(-1) })
    })
    sources.push(source)
  }

  const functionNamed = (source: Source, name: string): Syntax | undefined =>
    source.functions.get(name) ??
    sources.find((other) => other.functions.has(name))?.functions.get(name)

  const callsOf = (target: Syntax): ReadonlyArray<Syntax> =>
    sources.flatMap((source) =>
      source.calls.filter((call) => {
        const name = calleeOf(call)
        return name !== undefined && functionNamed(source, name) === target
      }),
    )

  const parameter = (node: Syntax, name: string): readonly [Syntax, number] | undefined => {
    for (const owner of [...sites.get(node)!.owners].reverse()) {
      const index = (owner.params as ReadonlyArray<Syntax>).findIndex(
        (param) => nameOf(param) === name,
      )
      if (index !== -1) return [owner, index]
    }
    return undefined
  }

  /** The value of the nearest declaration of `name` around `node`. */
  const constant = (node: Syntax, name: string): Syntax | undefined => {
    const { source, owners } = sites.get(node)!
    const named = source.constants.filter((entry) => entry.name === name)
    for (const owner of [...owners].reverse()) {
      const found = named.find((entry) => entry.owner === owner)
      if (found) return found.value
    }
    return named.find((entry) => entry.owner === undefined)?.value
  }

  const reading = new Set<Syntax>()

  /** The texts an expression can hold. A value the source does not spell out reads as `HOLE`. */
  const read = (node: Syntax | undefined): ReadonlyArray<string> => {
    if (node === undefined) return [HOLE]
    // A function that calls itself adds no text of its own.
    if (reading.has(node)) return []
    reading.add(node)
    const texts = textsOf(node)
    reading.delete(node)
    return texts
  }

  const textsOf = (node: Syntax): ReadonlyArray<string> => {
    switch (node.type) {
      case 'Literal':
        if (node.value === null) return []
        return typeof node.value === 'string' || typeof node.value === 'number'
          ? [`${node.value}`]
          : [HOLE]
      case 'TemplateLiteral':
        return (node.quasis as ReadonlyArray<{ value: { cooked: string } }>).reduce<
          ReadonlyArray<string>
        >(
          (texts, quasi, index) => {
            const fills = index === 0 ? [''] : read((node.expressions as Array<Syntax>)[index - 1])
            return texts.flatMap((text) => fills.map((fill) => text + fill + quasi.value.cooked))
          },
          [''],
        )
      case 'ConditionalExpression':
        return [node.consequent, node.alternate].flatMap((side) => read(side as Syntax))
      case 'LogicalExpression':
        return [node.left, node.right].flatMap((side) => read(side as Syntax))
      case 'CallExpression': {
        const name = calleeOf(node)
        const target = name === undefined ? undefined : functionNamed(sites.get(node)!.source, name)
        return target === undefined ? [HOLE] : returnsOf(target).flatMap(read)
      }
      case 'MemberExpression': {
        const [object, key] = [nameOf(node.object), nameOf(node.property)]
        const from = object === undefined ? undefined : parameter(node, object)
        if (from === undefined || key === undefined) return [HOLE]
        const given = callsOf(from[0]).flatMap(
          (call) => propertyOf((call.arguments as Array<Syntax>)[from[1]], key) ?? [],
        )
        return given.length === 0 ? [HOLE] : given.flatMap(read)
      }
      case 'Identifier': {
        const name = node.name as string
        const from = parameter(node, name)
        return from === undefined
          ? read(constant(node, name))
          : callsOf(from[0]).flatMap((call) => read((call.arguments as Array<Syntax>)[from[1]]))
      }
      default:
        return [HOLE]
    }
  }

  const reasons = new Set(written.flatMap(read))
  const names = new Set<string>()
  for (const call of sources.flatMap((source) => source.calls)) {
    const fields = (call.arguments as ReadonlyArray<Syntax>)[0]
    const callee = calleeOf(call)
    // `Result.fail` also carries codes, such as `vote-open`. Only a sentence reaches the player.
    if (callee === 'fail' && nameOf((call.callee as Syntax).object) === 'Result')
      for (const text of read(fields)) if (text.endsWith('.')) reasons.add(text)
    if (callee === 'Locked' || callee === 'TooEarly' || callee === 'Unaffordable')
      for (const key of ['what', 'research', 'era'])
        for (const text of read(propertyOf(fields, key))) names.add(text)
  }
  return { reasons, names }
}
