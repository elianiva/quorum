import { describe, expect, test } from 'vitest'
import { SLOW } from './slow.ts'
import { CHALLENGE_TUNING, LANGUAGE_IDS, type LanguageId } from '../src/catalog.ts'
import { runBot } from '../src/pacing.ts'
import { provisioned } from '../src/parts.ts'
import { liveFeatures } from '../src/features.ts'
import { budgetOf } from '../src/slo.ts'

const SEEDS = [1, 2, 3, 4, 5]
const NINETY_MINUTES = 90 * 60
const minutes = (seconds: number | undefined) => ((seconds ?? 0) / 60).toFixed(1)

describe('the Balanced bot at the Challenge pace', { timeout: 60_000 }, () => {
  for (const seed of SEEDS)
    test(`seed ${seed}: pays its way, raises Pre-seed within 20 min, and reaches Seed`, async ({
      annotate,
    }) => {
      const run = runBot(seed, NINETY_MINUTES)
      expect(run.game.stage).toBe(2)
      expect(run.milestones.preseed ?? Infinity).toBeLessThanOrEqual(20 * 60)
      expect(run.milestones['first-research'] ?? Infinity).toBeLessThan(5 * 60)
      expect(run.milestones['db-split'] ?? Infinity).toBeLessThan(10 * 60)
      const sized = run.game.nodes.filter(
        (node) => node.type === 'server' || node.type === 'database',
      )
      expect(sized.every((node) => provisioned(run.game, node))).toBe(true)
      const garage = run.margins.find((entry) => entry.stage === 0)
      const preseed = run.margins.find((entry) => entry.stage === 1)
      expect(garage?.live ?? -1).toBeGreaterThan(0)
      expect(preseed?.live ?? -1).toBeGreaterThan(0)
      const { milestones } = run
      await annotate(
        `Seed at ${minutes(milestones.seed)} min; Pre-seed ${minutes(milestones.preseed)}, ` +
          `first research ${minutes(milestones['first-research'])}, first upgrade ` +
          `${minutes(milestones['first-upgrade'])}, DB split ${minutes(milestones['db-split'])}, ` +
          `second server ${milestones['second-server'] === undefined ? 'never' : minutes(milestones['second-server'])}, ` +
          `first incident ${minutes(milestones['first-incident'])}, first Feature live ` +
          `${minutes(milestones['first-feature'])}, first hire ${minutes(milestones['first-hire'])}, ` +
          `${run.game.engineers.length} engineers and ${liveFeatures(run.game).length} Features at Seed; margin at Seed entry ` +
          `${((preseed?.live ?? 0) * 100).toFixed(0)}% live`,
      )
    })
})

describe.skipIf(!SLOW)(
  'the Balanced bot through Seed and Series A into Series B',
  { timeout: 360_000 },
  () => {
    for (const seed of SEEDS)
      test(`seed ${seed}: plays Seed, raises Series A, spreads across zones, raises Series B`, async ({
        annotate,
      }) => {
        const run = runBot(seed, 135 * 60, CHALLENGE_TUNING, 'balanced', 5)
        const { milestones } = run
        expect(run.game.stage).toBe(4)
        expect(milestones['series-b'] ?? Infinity).toBeLessThan(135 * 60)
        expect(milestones['search-engine'] ?? Infinity).toBeLessThan(milestones['series-a'] ?? 0)
        expect(milestones.waf ?? Infinity).toBeLessThan(milestones['series-a'] ?? 0)
        const seedEra = run.margins.find((entry) => entry.stage === 2)
        expect(seedEra?.live ?? -1).toBeGreaterThan(0)
        expect(milestones['second-zone'] ?? Infinity).toBeGreaterThan(milestones['series-a'] ?? 0)
        expect(milestones.standby ?? Infinity).toBeLessThan(milestones['series-b'] ?? 0)
        expect(run.game.apdex).toBeGreaterThan(0.9)
        const budget = budgetOf(run.game)
        await annotate(
          `Seed at ${minutes(milestones.seed)} min, Series A at ${minutes(milestones['series-a'])}; ` +
            `Search Engine ${minutes(milestones['search-engine'])}, WAF ${minutes(milestones.waf)}, ` +
            `second server ${minutes(milestones['second-server'])}; margin at Series A entry ` +
            `${((seedEra?.live ?? 0) * 100).toFixed(0)}% live; second zone ` +
            `${minutes(milestones['second-zone'])}, standby ${minutes(milestones.standby)}; ` +
            `Series B at ${minutes(milestones['series-b'])}; at 135 min ` +
            `${Math.round(run.game.users)} users, availability ${(budget.availability * 100).toFixed(2)}% ` +
            `against ${(budget.slo * 100).toFixed(1)}%`,
        )
      })
  },
)

describe.skipIf(!SLOW)('the Balanced bot for each founding language', { timeout: 360_000 }, () => {
  const SLOW_SHIPPING: ReadonlyArray<LanguageId> = ['rust', 'zig', 'java']
  /* Outcomes roll, so two seeds can differ by 15 minutes. The median ignores a Company that fails. */
  const LANGUAGE_SEEDS = Array.from({ length: 16 }, (_, index) => index + 1)
  const seedAt = (language: LanguageId) => {
    const times = LANGUAGE_SEEDS.map(
      (seed) =>
        runBot(seed, NINETY_MINUTES, CHALLENGE_TUNING, 'balanced', 2, {
          venture: 'b2b-saas',
          mutators: [],
          perks: {},
          language,
        }).milestones.seed ?? Infinity,
    ).toSorted((x, y) => x - y)
    return times[times.length / 2] ?? Infinity
  }

  test('reaches Seed within 1.3× of PHP, and a slow-shipping language reaches it later', async ({
    annotate,
  }) => {
    const php = seedAt('php')
    const times = LANGUAGE_IDS.map((id) => [id, id === 'php' ? php : seedAt(id)] as const)
    await annotate(times.map(([id, time]) => `${id} ${minutes(time)}`).join(', ') + ' min to Seed')
    for (const [id, time] of times) expect(time / php, id).toBeLessThan(1.3)
    for (const [id, time] of times.filter(([language]) => SLOW_SHIPPING.includes(language)))
      expect(time / php, id).toBeGreaterThan(1.1)
  })
})

describe('the boosting bot', { timeout: 60_000 }, () => {
  test('splits a specialist team and finishes boosted Studies', () => {
    const run = runBot(1, 130 * 60, CHALLENGE_TUNING, 'balanced', 6, null, true)
    expect(run.boosted).toBeGreaterThan(0)
    expect(run.game.teams.some((team) => team.kind === 'sre')).toBe(true)
  })
})
