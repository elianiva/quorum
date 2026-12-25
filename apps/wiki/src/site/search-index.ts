import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { MarkdownParser, type Markdown } from 'effect/ui/html'
import { Option, Schema } from 'effect'
import { filesIn, pathOf, ROOTS } from '../content-index.ts'
import { Frontmatter } from '../frontmatter.ts'
import { islandAttributes } from '../islands.ts'
import { loadLocale } from '../i18n/load.ts'
import { LOCALES, withLocale, type Locale } from '../i18n/locale.ts'
import { indexJson } from '../search.ts'

const decodeFrontmatter = Schema.decodeUnknownSync(Frontmatter)

const parsed = async (
  root: string,
  file: string,
): Promise<Readonly<{ frontmatter: Frontmatter | null; document: Markdown.Document }>> => {
  const source = await readFile(join(root, file), 'utf8')
  const result = MarkdownParser.parseMarkdownWithFrontmatter(source, {
    frontmatter: Frontmatter,
    islands: islandAttributes,
  })
  const raw = Option.getOrNull(result.frontmatter)
  return {
    frontmatter: raw === null ? null : decodeFrontmatter(raw),
    document: result.document,
  }
}

const cache = new Map<Locale, string>()

export const clearSearchIndexes = (): void => {
  cache.clear()
}

const make = async (locale: Locale): Promise<string> => {
  await loadLocale(locale)
  const [{ headingsOf, loadAllProse, textOf }, { pagesFor }] = await Promise.all([
    import('./content.ts'),
    import('./pages.ts'),
  ])
  await loadAllProse()
  const english = new Map<string, Awaited<ReturnType<typeof parsed>>>()
  for (const file of await filesIn(ROOTS.en))
    english.set(pathOf(file), await parsed(ROOTS.en, file))
  const localized = new Map<string, Awaited<ReturnType<typeof parsed>>>()
  if (locale !== 'en') {
    for (const file of await filesIn(ROOTS[locale]))
      localized.set(pathOf(file), await parsed(ROOTS[locale], file))
  }
  const pages = pagesFor(locale).map((page) => {
    const base = english.get(page.path)
    const own = localized.get(page.path)
    return {
      ...page,
      headings:
        page.headings.length > 0
          ? page.headings
          : base === undefined
            ? []
            : headingsOf(own?.document ?? base.document),
      text:
        page.text.length > 0
          ? page.text
          : base === undefined
            ? ''
            : textOf(own?.document ?? base.document),
    }
  })
  return indexJson(pages, locale)
}

export const searchIndex = async (locale: Locale): Promise<string> => {
  const known = cache.get(locale)
  if (known !== undefined) return known
  const made = await make(locale)
  cache.set(locale, made)
  return made
}

export const searchIndexes = async (): Promise<Readonly<Record<string, string>>> =>
  Object.fromEntries(
    await Promise.all(
      LOCALES.map(async (locale) => [
        withLocale(locale, '/search-index.json').slice(1),
        await searchIndex(locale),
      ]),
    ),
  )
