import { Schema } from 'effect'
import { LOG_KEY, readStored, writeStored } from './storage.ts'
import { download } from '../platform/files.ts'

const LOG_LINE_LIMIT = 2_000
/** One write rewrites the whole log on the main thread, and the closing save needs the rest of the quota. */
const LOG_CHAR_LIMIT = 1_000_000

export const LogEntry = Schema.Struct({
  t: Schema.Finite,
  type: Schema.String,
  data: Schema.String,
})
export type LogEntry = typeof LogEntry.Type

type Stored = Readonly<{
  session: string
  seq: number
  wall: number
  t: number
  type: string
  data: unknown
}>

let cache: Array<string> | null = null
let seq = 0
const session = `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`

const isStored = (value: unknown): value is Stored => {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return (
    typeof entry['session'] === 'string' &&
    typeof entry['seq'] === 'number' &&
    Number.isFinite(entry['seq']) &&
    typeof entry['wall'] === 'number' &&
    typeof entry['t'] === 'number' &&
    typeof entry['type'] === 'string' &&
    'data' in entry
  )
}

const newest = (lines: Array<string>): Array<string> => {
  let chars = 0
  const over = lines.findLastIndex((line, at) => {
    chars += line.length + 1
    return chars > LOG_CHAR_LIMIT || lines.length - at > LOG_LINE_LIMIT
  })
  return over === -1 ? lines : lines.slice(over + 1)
}

const load = (): Array<string> => {
  if (cache) return cache
  const raw = readStored(LOG_KEY)
  let entries: Array<Stored> = []
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed)) entries = parsed.filter(isStored).slice(-LOG_LINE_LIMIT)
  } catch {
    entries = []
  }
  seq = entries.reduce((highest, entry) => Math.max(highest, entry.seq), 0)
  cache = newest(entries.map((entry) => JSON.stringify(entry)))
  return cache
}

const persist = (lines: Array<string>): void => {
  if (writeStored(LOG_KEY, `[${lines.join()}]`)) return
  lines.splice(0, Math.floor(lines.length / 2))
  writeStored(LOG_KEY, `[${lines.join()}]`)
}

export const appendLog = (lines: ReadonlyArray<LogEntry>): void => {
  if (lines.length === 0) return
  const kept = load()
  const wall = Date.now()
  for (const line of lines) {
    seq += 1
    let data: unknown
    try {
      data = JSON.parse(line.data)
    } catch {
      data = line.data
    }
    const t = Math.round(line.t * 100) / 100
    const entry: Stored = { session, seq, wall, t, type: line.type, data }
    kept.push(JSON.stringify(entry))
  }
  cache = newest(kept)
  schedulePersist()
}

const PERSIST_AFTER_MS = 2_000
let pending: ReturnType<typeof setTimeout> | null = null

const flush = (): void => {
  if (pending !== null) clearTimeout(pending)
  pending = null
  if (cache) persist(cache)
}

const schedulePersist = (): void => {
  if (pending === null) pending = setTimeout(flush, PERSIST_AFTER_MS)
}

export const downloadLog = (): void => {
  download(
    load().join('\n'),
    `quorum-log-${new Date().toISOString().replace(/[:.]/g, '-')}.jsonl`,
    'application/x-ndjson',
  )
}

export const clearLog = (): void => {
  cache = []
  seq = 0
  flush()
}

declare global {
  interface Window {
    quorumLog?: () => ReadonlyArray<unknown>
  }
}

if (typeof window !== 'undefined') {
  window.quorumLog = () => load().map((entry) => JSON.parse(entry))
  window.addEventListener('pagehide', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}
