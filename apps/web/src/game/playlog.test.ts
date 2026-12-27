import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { LOG_KEY } from './storage.ts'

const QUOTA = 5_242_880

const stored = new Map<string, string>()
const listeners = new Map<string, () => void>()
let quota = QUOTA

const listen = (type: string, listener: () => void): void => void listeners.set(type, listener)

beforeEach(() => {
  stored.clear()
  quota = QUOTA
  vi.resetModules()
  vi.stubGlobal('window', {
    addEventListener: listen,
    localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (value.length > quota) throw new Error('QuotaExceededError')
        stored.set(key, value)
      },
    },
  })
  vi.stubGlobal('document', { addEventListener: listen })
})

afterEach(() => void vi.unstubAllGlobals())

const oldLog = (lines: number): string =>
  JSON.stringify(
    Array.from({ length: lines }, (_, at) => ({
      session: 'old',
      seq: at + 1,
      wall: 1,
      t: at,
      type: 'Sample',
      data: { pad: 'x'.repeat(4_000) },
    })),
  )

const closeAfterOneLine = async (): Promise<ReadonlyArray<number>> => {
  const { appendLog } = await import('./playlog.ts')
  appendLog([{ t: 9_999, type: 'Sample', data: '{}' }])
  listeners.get('pagehide')?.()
  const kept = JSON.parse(stored.get(LOG_KEY) ?? '[]') as ReadonlyArray<{ seq: number }>
  return kept.map((entry) => entry.seq)
}

const lastOf = (lines: number, last: number): ReadonlyArray<number> =>
  Array.from({ length: lines }, (_, at) => last - lines + 1 + at)

test('a log from before the character limit opens, and a closing tab writes its newest lines', async () => {
  stored.set(LOG_KEY, oldLog(1_000))
  const kept = await closeAfterOneLine()
  expect(stored.get(LOG_KEY)?.length).toBeLessThan(QUOTA / 4)
  expect(kept.length).toBeGreaterThan(200)
  expect(kept).toEqual(lastOf(kept.length, 1_001))
})

test('a refused write keeps the newest half', async () => {
  stored.set(LOG_KEY, oldLog(99))
  quota = 300_000
  expect(await closeAfterOneLine()).toEqual(lastOf(50, 100))
})
