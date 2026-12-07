import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { expect, test } from 'vitest'

const root = import.meta.dirname
const router = resolve(root, '..', 'update.ts')

const files = readdirSync(root, { withFileTypes: true }).flatMap((entry) =>
  entry.isFile() && entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')
    ? [join(root, entry.name)]
    : [],
)

const importsOf = (file: string): ReadonlyArray<string> =>
  [...readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map(
    (match) => match[1] ?? '',
  )

test('no update handler imports the update router', () => {
  const offending = files.flatMap((file) =>
    importsOf(file)
      .filter((spec) => {
        if (!spec.startsWith('.')) return false
        const base = resolve(dirname(file), spec)
        return base === router || `${base}.ts` === router
      })
      .map((spec) => `${relative(root, file)}: ${spec}`),
  )
  expect(files.length).toBeGreaterThan(0)
  expect(offending).toEqual([])
})
