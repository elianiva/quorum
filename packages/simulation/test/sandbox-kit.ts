import { Result } from 'effect'
import { expect } from 'vitest'
import { SLOW } from './slow.ts'
import type { Action } from '../src/actions.ts'
import { STEP_SECONDS } from '../src/catalog.ts'
import { GUIDED, START, advanceSandbox, passedAll, type Progress } from '../src/sandbox.ts'
import type { SandboxId } from '../src/sandbox-ids.ts'
import { solveFlow } from '../src/solve.ts'
import { step } from '../src/step.ts'
import type { Game } from '../src/state.ts'

export const ok = (action: Action): Game => {
  if (Result.isFailure(action)) throw new Error(JSON.stringify(action.failure))
  return action.success
}

export type Plan = (game: Game, passed: number) => Game
export type React = (game: Game) => Game

export const idle: Plan = (game) => game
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
