import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { Api } from '@quorum/rpc'
import { sqliteRunner } from '../platform/sqlite-runner.ts'

const contextsRoot = dirname(fileURLToPath(import.meta.url))

const importsAdapter =
  /(?:\bfrom\s+|\bimport\s*\(?\s*)['"](?:alchemy(?:\/|['"])|cloudflare:|@cloudflare\/|@sentry\/|wrangler)/

const namesHostType =
  /\b(?:D1Database|R2Bucket|KVNamespace|DurableObjectState|DurableObjectStorage|DurableObjectNamespace|ExecutionContext|Fetcher|SqlStorage|AnalyticsEngineDataset|Ai)\b/

const listSources = async (directory: string): Promise<Array<string>> => {
  const entries = await readdir(directory, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) return listSources(path)
      return entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts') ? [path] : []
    }),
  )
  return nested.flat()
}

test('backend contexts do not depend on the host platform', async () => {
  const sources = await listSources(contextsRoot)
  const violations: Array<string> = []

  for (const source of sources) {
    const text = await readFile(source, 'utf8')
    const file = relative(contextsRoot, source)

    if (importsAdapter.test(text))
      violations.push(`${file}: imports an Alchemy, Cloudflare, or Sentry adapter`)
    if (namesHostType.test(text)) violations.push(`${file}: names a Cloudflare global type`)
  }

  expect(sources.length).toBeGreaterThan(0)
  expect(violations).toEqual([])
})

test('a Challenge has no server surface', async () => {
  const requests = (Api as unknown as { requests: ReadonlyMap<string, unknown> }).requests
  expect([...requests.keys()].sort()).toEqual([
    'roomInfo',
    'roomPublish',
    'surveySubmit',
    'systemStatusGet',
  ])

  const contexts = await readdir(contextsRoot, { withFileTypes: true })
  expect(contexts.filter((entry) => entry.isDirectory() && /challenge/i.test(entry.name))).toEqual(
    [],
  )

  const sources = await listSources(contextsRoot)
  const stores = await Promise.all(
    sources.map(
      async (source) => [relative(contextsRoot, source), await readFile(source, 'utf8')] as const,
    ),
  )
  expect(stores.filter(([, text]) => text.includes('ResultStore')).map(([file]) => file)).toEqual(
    [],
  )

  const tables = await sqliteRunner()
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all<{ name: string }>()
  expect(tables.results.map((row) => row.name)).not.toContain('results')
})
