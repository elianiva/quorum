import { Result } from 'effect'
import { expect } from 'vitest'
import { SLOW } from './slow.ts'
import { connect, openRegion, place, type Action } from '../src/actions.ts'
import { STEP_SECONDS, type IncidentId } from '../src/catalog.ts'
import { GUIDED, START, advanceSandbox, passedAll, type Progress } from '../src/sandbox.ts'
import type { SandboxId } from '../src/sandbox-ids.ts'
import { solveFlow } from '../src/solve.ts'
import { step } from '../src/step.ts'
import { nextRandom } from '../src/random.ts'
import { activeIncident, type Game, type GameNode } from '../src/state.ts'

export const ok = (result: Result.Result<Game, unknown>): Game => {
  if (Result.isFailure(result)) throw new Error(JSON.stringify(result.failure))
  return result.success
}

export const accepted = (action: Action): Game | null =>
  Result.isSuccess(action) ? action.success : null

export const nodeOf = (game: Game, id: string): GameNode => {
  const node = game.nodes.find((entry) => entry.id === id)
  if (!node) throw new Error(`No Node ${id}.`)
  return node
}

export const pick = <T>(next: () => number, items: ReadonlyArray<T>): T =>
  items[Math.floor(next() * items.length)] as T

/** Whole numbers below `n`, drawn in order from `nextRandom` starting at `seed`. */
export const roller = (seed: number): ((n: number) => number) => {
  let random = seed
  return (n) => {
    const [value, next] = nextRandom(random)
    random = next
    return Math.floor(value * n)
  }
}

export type Plan = (game: Game, passed: number) => Game
export type React = (game: Game) => Game

export const idle: Plan = (game) => game

export const atStart =
  (change: (game: Game) => Game): Plan =>
  (game, passed) =>
    passed === 0 ? change(game) : game

export const answers =
  (kind: IncidentId, answer: (game: Game) => Game, after = 0): React =>
  (game) => {
    const incident = activeIncident(game)
    return incident?.kind === kind && game.time - incident.startedAt >= after ? answer(game) : game
  }

/** Opens `region` and puts a size-3 Go App Server there, wired like the home ones. */
export const regionServer = (game: Game, region: 'eu' | 'apac'): Game => {
  let next = ok(place(ok(openRegion(game, region)), 'server', 600, 300, region))
  const id = lastId(next)
  next = {
    ...next,
    nodes: next.nodes.map((node) => (node.id === id ? { ...node, size: 3, runtime: 'go' } : node)),
  }
  for (const to of ['wide', 'storage', 'psp']) next = ok(connect(next, id, to))
  return ok(connect(next, `users-${region}`, id))
}
export const LONG = 900
const COARSE_STEP_SECONDS = SLOW ? 1 : 10

export const play = (
  id: SandboxId,
  plan: Plan,
  seconds: number,
  react: React = (game) => game,
): Progress & Readonly<{ elapsed: number; game: Game }> => {
  const sandbox = GUIDED[id]
  let game = plan(sandbox.start(), 0)
  let progress = START
  let elapsed = 0
  for (; elapsed < seconds && !passedAll(sandbox, progress); elapsed += COARSE_STEP_SECONDS) {
    const from = game
    game = react(step(game, COARSE_STEP_SECONDS).game)
    const next = advanceSandbox(sandbox, progress, from, game, solveFlow(game), COARSE_STEP_SECONDS)
    game = next.game
    progress = next.progress
    if (next.advanced) game = plan(game, progress.objective)
  }
  return { ...progress, elapsed, game }
}

/* The browser runs one Simulation step per tick, and the player acts between ticks. */
export const playLive = (
  id: SandboxId,
  react: React,
  seconds: number,
): Progress & Readonly<{ elapsed: number; game: Game }> => {
  const sandbox = GUIDED[id]
  let game = sandbox.start()
  let progress = START
  let elapsed = 0
  for (; elapsed < seconds && !passedAll(sandbox, progress); elapsed += STEP_SECONDS) {
    const from = react(game)
    game = step(from, STEP_SECONDS).game
    const next = advanceSandbox(sandbox, progress, from, game, solveFlow(game), STEP_SECONDS)
    game = next.game
    progress = next.progress
  }
  return { ...progress, elapsed, game }
}

export const lastId = (game: Game): string => game.nodes.at(-1)?.id ?? ''

export const passesInTime = (
  run: Readonly<{ objective: number; elapsed: number }>,
  objectives: number,
) => {
  expect(run.objective).toBe(objectives)
  expect(run.elapsed).toBeGreaterThanOrEqual(120)
  expect(run.elapsed).toBeLessThanOrEqual(660)
}
