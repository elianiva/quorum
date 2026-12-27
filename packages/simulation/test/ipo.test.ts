import { Result } from 'effect'
import { expect, test } from 'vitest'
import { raise } from '../src/actions.ts'
import { INSIGHT_POOLS } from '../src/catalog.ts'
import { link, node, preseedGame } from '../src/company.ts'
import { checklistOf, PRE_IPO_STAGE } from '../src/ipo.ts'
import { designGame } from '../src/sandbox.ts'
import { solveFlow } from '../src/solve.ts'
import { CORE_TEAM, NEW_ENGINEER, type Game } from '../src/state.ts'
import { step } from '../src/step.ts'
import { valuationOf } from '../src/valuation.ts'

const STEP = 0.1
const FIRST_HOUR = 0
const LAST_HOUR = 10

const withRuleOf40 = (game: Game, target: number): Game => {
  const { margin } = valuationOf(game, solveFlow(game))
  const hours = LAST_HOUR - FIRST_HOUR + 1
  const first = game.users / (1 + ((target - margin) * hours) / (8_760 * 100))
  return {
    ...game,
    budget: [FIRST_HOUR, LAST_HOUR].map((hour) => ({
      hour,
      requests: 1e12,
      failed: 0,
      users: hour === FIRST_HOUR ? first : game.users,
    })),
  }
}

const ready = (): Game => {
  const { nodes, links, boxes, nextId, researched } = designGame('delivery')
  const base = { ...preseedGame(), nodes, links, boxes, nextId, researched }
  return withRuleOf40(
    {
      ...base,
      stage: PRE_IPO_STAGE,
      time: LAST_HOUR * 60,
      users: 60_000_000,
      cash: 1e12,
      nextIncidentAt: 1e9,
      nodes: [
        ...base.nodes,
        node('users-eu', 'users', 0, 900, { region: 'eu' }),
        node('server-eu', 'server', 300, 900, { region: 'eu' }),
        node('database-eu', 'database', 600, 900, { region: 'eu' }),
      ],
      links: [...base.links, link('users-eu', 'server-eu'), link('server-eu', 'database-eu')],
      researched: [...base.researched, 'soc2', 'gdpr-residency', 'geo-dns'],
      teams: [...base.teams, { ...CORE_TEAM, id: 'security', name: 'Security', kind: 'security' }],
      engineers: [
        ...base.engineers,
        { ...NEW_ENGINEER, id: 'e1', team: 'security', language: 'php', hiredAt: 0 },
      ],
      drill: { _tag: 'Recovered', startedAt: 0, rto: 1, rpo: 0 },
    },
    1_000,
  )
}

const openItems = (game: Game): ReadonlyArray<string> =>
  checklistOf(game, solveFlow(game))
    .filter((item) => !item.met)
    .map((item) => item.id)

const without = (game: Game, id: string): Game => ({
  ...game,
  researched: game.researched.filter((entry) => entry !== id),
})

test.each<[string, (game: Game) => Game]>([
  ['rule40', (game) => withRuleOf40(game, 39.99)],
  ['users', (game) => withRuleOf40({ ...game, users: 49_999_999.9 }, 1_000)],
  [
    'soc2',
    (game) => ({
      ...without(game, 'soc2'),
      pools: { ...game.pools, ...Object.fromEntries(INSIGHT_POOLS.map((pool) => [pool, 1e9])) },
      studies: {
        _tag: 'Working',
        current: { id: 'soc2', phase: { _tag: 'Running', progress: 1 - 1e-8 } },
        queued: [],
      },
    }),
  ],
])('the Step that completes the IPO checklist offers the round, with %s last', (id, open) => {
  const before = open(ready())
  expect(openItems(before)).toEqual([id])
  const { game } = step(before, STEP)
  expect(openItems(game)).toEqual([])
  expect(game.round._tag).toBe('Offered')
  expect(Result.isSuccess(raise(game))).toBe(true)
})

test.each<[string, (game: Game) => Game]>([
  ['rule40', (game) => withRuleOf40(game, 0)],
  ['users', (game) => ({ ...game, users: 40_000_000 })],
  [
    'reliability',
    (game) => ({ ...game, budget: game.budget.map((e) => ({ ...e, failed: 1e10 })) }),
  ],
  ['soc2', (game) => without(game, 'soc2')],
  ['drill', (game) => ({ ...game, drill: { _tag: 'Idle' } })],
  ['residency', (game) => without(game, 'gdpr-residency')],
])('no Step offers the IPO round while %s is open', (id, open) => {
  const { game } = step(open(ready()), STEP)
  expect(openItems(game)).toContain(id)
  expect(game.round._tag).not.toBe('Offered')
})
