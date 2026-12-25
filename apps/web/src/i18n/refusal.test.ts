import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, test } from 'vitest'
import { Refusal } from '@quorum/simulation/actions'
import { supportedLocales } from './index.ts'
import { copyIn, loadLocale } from './messages.ts'
import { HOLE, refusalTexts } from './refusal-sources.ts'
import { reasonIn, refusalIn } from './refusal.ts'

/* The Simulation refuses a move, and the Room server refuses one for an online Company. */
const { reasons, names } = refusalTexts(
  ['packages/simulation/src', 'apps/backend/src'].map((root) =>
    fileURLToPath(new URL(`../../../../${root}`, import.meta.url)),
  ),
)

/** A text with its slots filled, once with a name and once with a number in each slot. */
const samples = (text: string): ReadonlyArray<string> =>
  text
    .split(HOLE)
    .slice(1)
    .reduce<ReadonlyArray<string>>(
      (built, part) => built.flatMap((start) => ['Cache', '7'].map((fill) => start + fill + part)),
      [text.split(HOLE)[0]!],
    )

/* Words that only English uses. One of them in another language means a loose pattern matched
   a refusal that has no copy, and left part of it in English. */
const ENGLISH = /\b(the|this|that|is|are|it|its|has|have|needs?|first|only|of|to|for|from|with)\b/i

/* Names that every language writes the same way. */
const SHARED = ['TTL', 'GOGC', 'ZGC', 'GitOps']

const translated = supportedLocales.map(({ value }) => value).filter((locale) => locale !== 'en')

beforeAll(async () => {
  await Promise.all(translated.map(loadLocale))
})

describe('every refusal', () => {
  test('the reader follows each one to its text', () => {
    expect(reasons.size).toBeGreaterThan(300)
    expect(reasons).not.toContain(HOLE)
  })

  test('English shows the text as written', () => {
    for (const reason of reasons)
      expect(samples(reason).filter((text) => reasonIn(copyIn('en'), text) === text)).not.toEqual(
        [],
      )
  })

  test.each(translated)('has a reason in %s', (locale) => {
    const t = copyIn(locale)
    const missing = [...reasons].filter((reason) =>
      samples(reason).every((text) => {
        const shown = reasonIn(t, text)
        return shown === text || ENGLISH.test(shown)
      }),
    )
    expect(missing.map((reason) => reason.replaceAll(HOLE, '…'))).toEqual([])
  })

  test('has a translated name', () => {
    const missing = [...names].filter(
      (name) =>
        /[a-z]/i.test(name) &&
        !SHARED.includes(name) &&
        translated.every((locale) => {
          const [shown, control] = [name.replaceAll(HOLE, 'Large'), 'x'].map((what) =>
            refusalIn(copyIn(locale), Refusal.TooEarly({ what: what!, era: 'x' })),
          )
          return shown === control!.replace('x', name.replaceAll(HOLE, 'Large'))
        }),
    )
    expect(missing.map((name) => name.replaceAll(HOLE, '…'))).toEqual([])
  })
})

describe('what fills a slot', () => {
  test('a list of names reads in the chosen language', () => {
    expect(reasonIn(copyIn('es'), 'Only during Traffic spike or Instance failure.')).toBe(
      'Solo durante Pico de tráfico o Fallo de instancia.',
    )
  })

  test('a refusal inside a refusal reads in the chosen language', () => {
    expect(reasonIn(copyIn('fr'), 'The plan breaks a Link: That link would make a loop.')).toBe(
      'Le plan casse un lien : Ce lien ferait une boucle.',
    )
  })

  test('a Service keeps the name the player typed', () => {
    expect(reasonIn(copyIn('es'), 'Search is still being set up.')).toBe(
      'Search todavía se está preparando.',
    )
  })
})
