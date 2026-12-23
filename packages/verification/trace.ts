// Checks a recorded run of the real code against a Blood model in this package. A line is one
// step: the model's action name and arguments, and what the code can see of the state after it.
// The first line is the initial state. Lines without an action are any step or none.
import { readFileSync } from 'node:fs'

export type TraceLine = Readonly<{
  action?: string
  args?: ReadonlyArray<unknown>
  state?: Readonly<Record<string, unknown>>
}>

type Checker = Readonly<{
  memory: Readonly<{ buffer: ArrayBuffer }>
  blood_alloc: (size: number, align: number) => number
  blood_free: (pointer: number, size: number) => void
  trace_check: (name: number, nameLen: number, log: number, logLen: number) => bigint
  trace_len: (handle: bigint) => number
  trace_take: (handle: bigint, out: number, outLen: number) => void
}>

// The Simulation's tests compile this file with no DOM types, which is where TypeScript declares
// `WebAssembly`.
const { WebAssembly: wasm } = globalThis as unknown as Readonly<{
  WebAssembly: Readonly<{
    Module: new (bytes: Uint8Array) => object
    Instance: new (module: object) => Readonly<{ exports: unknown }>
  }>
}>

let loaded: Checker | null = null
const checker = (): Checker =>
  (loaded ??= new wasm.Instance(
    new wasm.Module(readFileSync(new URL('./trace.wasm', import.meta.url))),
  ).exports as Checker)

/** Null when the run is a behavior of `model`, else the line that no behavior explains. */
export const traceRefusal = (model: string, lines: ReadonlyArray<TraceLine>): string | null => {
  const trace = checker()
  const put = (text: string): readonly [number, number] => {
    const bytes = new TextEncoder().encode(text)
    const at = trace.blood_alloc(bytes.length, 16) >>> 0
    new Uint8Array(trace.memory.buffer, at, bytes.length).set(bytes)
    return [at, bytes.length]
  }
  const name = put(model)
  const log = put(lines.map((line) => JSON.stringify(line)).join('\n'))
  const refusal = trace.trace_check(...name, ...log)
  trace.blood_free(...name)
  trace.blood_free(...log)
  const length = trace.trace_len(refusal)
  const out = trace.blood_alloc(Math.max(length, 1), 16) >>> 0
  trace.trace_take(refusal, out, length)
  const text = new TextDecoder().decode(new Uint8Array(trace.memory.buffer, out, length))
  trace.blood_free(out, Math.max(length, 1))
  return text === '' ? null : text
}

/** A seeded random source in [0, 1), so a failing run can be replayed. */
export const seeded = (seed: number): (() => number) => {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
