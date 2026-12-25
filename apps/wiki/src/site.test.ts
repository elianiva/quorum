import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { beforeAll, expect, test } from 'vitest'
import {
  COMPONENT_IDS,
  CVE_TERMS,
  GLOSSARY,
  INCIDENT_IDS,
  RUNTIME_IDS,
  FRAMEWORK_IDS,
  researchList,
} from '@quorum/simulation/catalog'
import { SANDBOX_IDS, SANDBOX_THEMES } from '@quorum/simulation/sandbox-ids'
import { GUIDED_SUMMARY } from '@quorum/simulation/sandbox-summary'
import { buildIndex, loadIndex, indexJson, search } from './search.ts'
import { CONTENT, linksFrom, loadAllProse, proseAt } from './site/content.ts'
import { markdownFiles } from './site/markdown.ts'
import { markdownPath } from './site.ts'
import { pageAt, pagesFor } from './site/pages.ts'
import { prosePaths } from './site/content.ts'

beforeAll(async () => {
  await loadAllProse()
}, 60_000)

test('every page has one path, without a trailing slash', () => {
  const paths = pagesFor('en').map((page) => page.path)
  expect(new Set(paths).size).toBe(paths.length)
  expect(paths.filter((path) => path !== '/' && path.endsWith('/'))).toEqual([])
})

test('every catalog entry has its own page', () => {
  const paths = [
    ...COMPONENT_IDS.map((id) => `/components/${id}`),
    ...researchList.map((entry) => `/research/${entry.id}`),
    ...INCIDENT_IDS.map((id) => `/incidents/${id}`),
    ...RUNTIME_IDS.map((id) => `/runtimes/${id}`),
    ...FRAMEWORK_IDS.map((id) => `/frameworks/${id}`),
    ...GLOSSARY.map((entry) => `/glossary/${entry.id}`),
    ...CVE_TERMS.map((entry) => `/glossary/${entry.id}`),
    ...SANDBOX_IDS.map((id) => `/sandboxes/${id}`),
  ]
  expect(paths.filter((path) => pageAt(path) === null)).toEqual([])
})

test('every prose file belongs to a page', () => {
  expect(prosePaths.filter((path) => pageAt(path) === null)).toEqual([])
})

test('every internal link has a page', () => {
  const known = new Set(pagesFor('en').map((page) => page.path))
  const missing = Object.keys(CONTENT.en).flatMap((from) =>
    [...linksFrom(from).paths]
      .filter((to) => to !== '' && !known.has(to.replace(/\/$/, '')))
      .map((to) => `${from} -> ${to}`),
  )
  expect(missing).toEqual([])
})

test('design links stay in the wiki or point at the repository', () => {
  const dir = join(import.meta.dirname, '../content/design')
  const repository = 'https://github.com/elianiva/quorum/'
  const material = /(^|\/)(CONTEXT\.md|docs\/)/
  const bad = readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) =>
      [...readFileSync(join(dir, file), 'utf8').matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)]
        .map((match) => match[1] ?? '')
        .flatMap((target) => {
          if (target.startsWith('#') || target.startsWith('/')) return []
          if (target.startsWith('http://') || target.startsWith('https://'))
            return material.test(target) && !target.startsWith(repository)
              ? [`${file}: ${target}`]
              : []
          return [`${file}: ${target}`]
        }),
    )
  expect(bad).toEqual([])
})

test('every case study has a stopping point and three sources', () => {
  const cases = Object.entries(CONTENT.en).filter(
    ([, entry]) =>
      entry.frontmatter?.group === 'Ran in production' ||
      entry.frontmatter?.group === 'When it broke',
  )
  const bad: Array<string> = []
  for (const [path, entry] of cases) {
    const prose = proseAt('en', path, true)
    if (prose === null) {
      bad.push(`${path}: no prose`)
      continue
    }
    const headings = new Set(prose.headings.map((heading) => heading.text))
    if (!headings.has('Where the game stops')) bad.push(`${path}: no Where the game stops`)
    if (!headings.has('Sources')) bad.push(`${path}: no Sources`)
    if (entry.frontmatter?.group === 'When it broke') {
      if (!headings.has('What broke')) bad.push(`${path}: no What broke`)
      if (!headings.has('What changed')) bad.push(`${path}: no What changed`)
    }
    const source = readFileSync(resolve(import.meta.dirname, '../../..', entry.source), 'utf8')
    const list = source.split(/^## Sources$/m)[1] ?? ''
    const count = [...list.matchAll(/^- \[[^\]]+\]\([^)]+\)/gm)].length
    if (count < 3) bad.push(`${path}: ${count} sources`)
  }
  expect(cases.length).toBeGreaterThan(0)
  expect(bad).toEqual([])
})

test('search ranks a title match first and survives a typo', () => {
  const index = buildIndex(pagesFor('en'))
  expect(search(index, 'improve the wiki')[0]?.path).toBe('/about/contributing')
  expect(search(index, 'kubernets')[0]?.path).toBe('/components/cluster')
  expect(search(index, 'zzzz')).toEqual([])
})

test('the built search index loads the way the browser loads it', () => {
  const loaded = loadIndex(indexJson(pagesFor('en'), 'en'))
  expect(search(loaded, 'lb')[0]?.path).toBe('/components/lb')
  expect(search(loaded, 'kubernets')[0]?.path).toBe('/components/cluster')
})

test('every page has a Markdown twin', async () => {
  const files = await markdownFiles()
  expect(pagesFor('en').filter((page) => !(markdownPath(page.path).slice(1) in files))).toEqual([])
  expect(files['llms.txt']).toContain('/components/server.md')
})

test('every Sandbox has an authored page with a Spoiler block, so a new scenario needs one', () => {
  const missing = SANDBOX_IDS.filter((id) => {
    const found = proseAt('en', `/sandboxes/${id}`)
    return (
      found === null ||
      !found.document.blocks.some((block) => block._tag === 'Island' && block.name === 'Spoiler')
    )
  })
  expect(missing).toEqual([])
})

test('the Sandboxes hub lists every Sandbox once, under its theme', async () => {
  const text = (await markdownFiles())['sandboxes.md'] ?? ''
  expect(text).not.toMatch(/\btracks?\b/i)
  for (const theme of SANDBOX_THEMES) {
    const names = theme.sandboxes.map((id) => GUIDED_SUMMARY[id].name)
    expect(text).toContain(`: ${names.join(', ')}.`)
  }
  expect(SANDBOX_THEMES.flatMap((theme) => theme.sandboxes).toSorted()).toEqual(
    [...SANDBOX_IDS].toSorted(),
  )
})

test('a Spoiler exports to Markdown as a blockquote under its label', async () => {
  const text = (await markdownFiles())['sandboxes/stampede.md'] ?? ''
  expect(text).toContain('> **Spoiler: ways to solve it**')
  expect(text).toContain('> **These pass.**')
})
