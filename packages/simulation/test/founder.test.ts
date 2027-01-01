import { Result, Schema } from 'effect'
import { describe, expect, test } from 'vitest'
import { preseedGame } from '../src/company.ts'
import { solveFlow } from '../src/solve.ts'
import { devHoursPerk, devHoursRate, founderFluency, languageOfService } from '../src/team.ts'
import { blankNode } from '../src/actions.ts'
import { foundCompany, startRuntimeOf, withFounding } from '../src/founding.ts'
import { frameworkReady, languageOf, needs, runtimeReady } from '../src/lookups.ts'
import {
  ACHIEVEMENT_GROUPS,
  ACHIEVEMENT_IDS,
  LANGUAGE_IDS,
  MUTATOR_IDS,
  RUNTIMES,
  VENTURE_IDS,
} from '../src/catalog.ts'
import {
  buyPerk,
  chooseVenture,
  earnAchievements,
  emptyFounder,
  Founder,
  foundingOf,
  refunded,
  seeAchievements,
  toggleMutator,
  unseenAchievements,
} from '../src/founder.ts'

describe('the Founder picks any Venture or Mutator', () => {
  test('every Venture is open on a fresh Founder', () => {
    for (const id of VENTURE_IDS) {
      const changed = chooseVenture(emptyFounder(), id)
      expect(Result.isSuccess(changed)).toBe(true)
      if (Result.isSuccess(changed)) expect(foundingOf(changed.success).venture).toBe(id)
    }
  })

  test('every Mutator is open on a fresh Founder', () => {
    for (const id of MUTATOR_IDS) {
      const changed = toggleMutator(emptyFounder(), id)
      expect(Result.isSuccess(changed)).toBe(true)
      if (Result.isSuccess(changed)) expect(foundingOf(changed.success).mutators).toEqual([id])
    }
  })

  test('a Mutator toggles off again', () => {
    const on = toggleMutator(emptyFounder(), 'no-caches')
    expect(Result.isSuccess(on)).toBe(true)
    if (Result.isFailure(on)) return
    const off = toggleMutator(on.success, 'no-caches')
    expect(Result.isSuccess(off)).toBe(true)
    if (Result.isSuccess(off)) expect(foundingOf(off.success).mutators).toEqual([])
  })

  test('Perks still cost Legacy', () => {
    expect(Result.isFailure(buyPerk(emptyFounder(), 'angel-network'))).toBe(true)
  })

  test('Night shift adds 10% Dev Hours per level', () => {
    const base = preseedGame()
    const withLevel = (level: number) => ({
      ...base,
      founding: { ...base.founding, perks: { 'night-shift': level } },
    })
    expect(devHoursPerk(base)).toBe(1)
    expect(devHoursPerk(withLevel(3))).toBeCloseTo(1.3)
    const ledger = solveFlow(base)
    expect(devHoursRate(base, ledger)).toBeGreaterThan(0)
    expect(devHoursRate(withLevel(2), ledger) / devHoursRate(base, ledger)).toBeCloseTo(1.2)
  })

  test('a Founder file from before the change still loads', () => {
    const old = JSON.stringify({
      legacy: 12,
      earned: 12,
      perks: { 'angel-network': 1 },
      ventures: ['b2b-saas', 'fintech'],
      mutators: ['no-caches'],
      venture: 'fintech',
      chosen: ['no-caches'],
      history: [],
    })
    const founder = Schema.decodeSync(Schema.fromJsonString(Founder))(old)
    expect(founder.legacy).toBe(12)
    expect(foundingOf(founder)).toEqual({
      venture: 'fintech',
      mutators: ['no-caches'],
      perks: { 'angel-network': 1 },
      language: 'php',
    })
  })
})

describe('the retired Autopilot perk', () => {
  test('pays back every level a Founder bought, once', () => {
    const owner = (level: number) => ({
      ...emptyFounder(),
      legacy: 5,
      earned: 200,
      perks: { 'night-shift': 1, autopilot: level },
    })
    expect(refunded(owner(1)).legacy).toBe(5 + 11)
    expect(refunded(owner(2)).legacy).toBe(5 + 11 + 34)
    const paid = refunded(owner(3))
    expect(paid.legacy).toBe(5 + 11 + 34 + 101)
    expect(paid.earned).toBe(200)
    expect(paid.perks).toEqual({ 'night-shift': 1 })
    expect(refunded(paid)).toEqual(paid)
  })
})

describe('the achievement board', () => {
  test('puts every achievement in exactly one group', () => {
    const grouped = ACHIEVEMENT_GROUPS.flatMap((group) => group.achievements)
    expect(grouped.toSorted((a, b) => a.localeCompare(b))).toEqual(
      [...ACHIEVEMENT_IDS].toSorted((a, b) => a.localeCompare(b)),
    )
  })

  test('marks an achievement earned after the last look as new', () => {
    const seen = seeAchievements(earnAchievements(emptyFounder(), ['hello-world']))
    const later = earnAchievements(seen, ['metastable'])
    expect(unseenAchievements(later)).toEqual(['metastable'])
    expect(unseenAchievements(seeAchievements(later))).toEqual([])
  })

  test('reads a founder saved before the board kept track of what was seen', () => {
    const old = Schema.decodeUnknownSync(Founder)({ achievements: ['hello-world'] })
    expect(unseenAchievements(old)).toEqual(['hello-world'])
  })
})

describe('the founding language', () => {
  const found = (venture: 'b2b-saas' | 'government', language: 'php' | 'go') =>
    foundCompany(1, { venture, mutators: [], perks: {}, language })

  test('a Go founder starts on net/http with Go researched, and the founder works fully on it', () => {
    const game = found('b2b-saas', 'go')
    expect(game.nodes.find((node) => node.type === 'server')?.runtime).toBe('go')
    expect(game.researched).toContain('lang-go')
    expect(game.founding.language).toBe('go')
    expect(founderFluency(game)).toBe(1)
  })

  test.each(LANGUAGE_IDS.filter((id) => id !== 'php'))(
    'a %s founder starts with nothing of PHP, in the Garage and after a head start',
    (language) => {
      const founding = { venture: 'b2b-saas' as const, mutators: [], perks: {}, language }
      const games = [
        foundCompany(1, founding),
        foundCompany(1, { ...founding, perks: { 'head-start': 3 } }),
        withFounding(preseedGame(1), founding),
      ]
      for (const game of games) {
        expect(game.researched).toContain(`lang-${language}`)
        expect(game.researched.filter((id) => id === 'lang-php' || needs(id, 'lang-php'))).toEqual(
          [],
        )
        expect(new Set(game.nodes.map(languageOf))).toEqual(new Set([language]))
        expect(runtimeReady(game, 'mod_php')).toBe(false)
        expect(frameworkReady(game, 'laravel')).toBe(false)
      }
    },
  )

  test('a PHP founder keeps PHP-FPM after a head start', () => {
    const game = foundCompany(1, {
      venture: 'b2b-saas',
      mutators: [],
      perks: { 'head-start': 1 },
      language: 'php',
    })
    expect(game.researched).toEqual(expect.arrayContaining(['lang-php', 'php-fpm']))
    expect(game.nodes.find((node) => node.type === 'server')?.runtime).toBe('php_fpm')
  })

  test('a Company with no App Server left still writes and places the founding language', () => {
    const game = found('b2b-saas', 'go')
    const sold = { ...game, nodes: game.nodes.filter((node) => node.type !== 'server') }
    expect(languageOfService(sold)).toBe('go')
    expect(founderFluency(sold)).toBe(1)
    expect(blankNode(sold, 'n1', 'server', 0, 0).runtime).toBe('go')
  })

  test('every language starts on a runtime of its own', () => {
    for (const id of LANGUAGE_IDS) expect(RUNTIMES[startRuntimeOf(id)].language).toBe(id)
  })

  test('the founder works at the foreign rate once no Service runs the founding language', () => {
    const game = found('b2b-saas', 'go')
    const moved = {
      ...game,
      nodes: game.nodes.map((node) =>
        node.type === 'server' ? { ...node, runtime: 'tokio' as const } : node,
      ),
    }
    expect(founderFluency(moved)).toBe(0.7)
  })

  test('a Venture that refuses the language falls back to its own', () => {
    const game = found('government', 'go')
    expect(game.founding.language).toBe('java')
    expect(game.nodes.find((node) => node.type === 'server')?.runtime).toBe('tomcat')
  })
})
