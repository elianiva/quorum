// Plays the incident objective of real guided Sandboxes in the browser's order (clock.ts `tick`):
// the player may act, then a tick runs 0 to 100 steps of STEP_SECONDS, then `advanceSandbox` runs
// with the game from before the steps. Each run is checked against the `played` model of
// verification/sandbox_progress.spock. The player answers the incident after a random delay, or
// never, and sometimes restarts a server the incident did not pick, which can break the
// objective without answering anything.
import { Result } from 'effect'
import { expect, test } from 'vitest'
import * as Actions from '../src/actions.ts'
import { STEP_SECONDS } from '../src/catalog.ts'
import { nextRandom } from '../src/random.ts'
import { GUIDED, advanceSandbox, type Progress } from '../src/sandbox.ts'
import type { SandboxId } from '../src/sandbox-ids.ts'
import { solveFlow } from '../src/solve.ts'
import { activeIncident, type Game } from '../src/state.ts'
import { step } from '../src/step.ts'
import { traceRefusal, type TraceLine } from './spock.ts'

type Answer = (game: Game, target: string) => Actions.Action

const restartTarget: Answer = (game, target) => Actions.restart(game, target)

// Each Sandbox's incident objective holds 120 s, and `survive` is on, as `played` says.
const CASES: ReadonlyArray<readonly [string, SandboxId, Answer, (game: Game) => Game]> = [
  ['stale-opcache', 'stale-opcache', restartTarget, (game) => game],
  ['bun-compat', 'bun-compat', restartTarget, (game) => game],
  ['config', 'config', (game) => Actions.rollBackConfig(game), (game) => game],
  ['supply-chain', 'supply-chain', (game) => Actions.pinAndRedeploy(game), (game) => game],
  // One server left: the restart that answers the incident breaks the objective.
  [
    'stale-opcache, one server',
    'stale-opcache',
    restartTarget,
    (game) => Actions.disconnect(game, 'lb', 'server2'),
  ],
]

const MAX_STEPS = 100
const LIMIT_SECONDS = 400

const observe = (index: number, progress: Progress, game: Game): Record<string, unknown> => {
  const incident = activeIncident(game)
  return {
    passed: progress.objective > index,
    held: Math.round(progress.held / STEP_SECONDS),
    fired: progress.fired,
    incident: incident === null ? 'Quiet' : incident.remaining <= 0 ? 'Answered' : 'Running',
  }
}

const play = (
  id: SandboxId,
  answer: Answer,
  setup: (game: Game) => Game,
  seed: number,
): ReadonlyArray<TraceLine> => {
  const sandbox = GUIDED[id]
  const index = sandbox.objectives.findIndex((objective) => objective.incident !== undefined)
  const objective = sandbox.objectives[index]
  if (!objective?.incident?.survive || objective.hold !== 120) throw new Error(`${id} is not 120 s`)
  let random = seed * 7_919
  const roll = (): number => {
    const [value, next] = nextRandom(random)
    random = next
    return value
  }
  // How eager this player is to answer: never, or with this chance on each tick.
  const eager = seed % 4 === 0 ? 0 : 0.02 + roll() * 0.1
  let game = setup(sandbox.start())
  let progress: Progress = { objective: index, held: 0, fired: false }
  const lines: Array<TraceLine> = [{ state: observe(index, progress, game) }]
  while (progress.objective === index && game.time < LIMIT_SECONDS) {
    const incident = activeIncident(game)
    if (incident !== null && incident.remaining > 0 && roll() < eager) {
      const answered = answer(game, incident.nodeId ?? '')
      if (Result.isSuccess(answered) && (activeIncident(answered.success)?.remaining ?? 1) <= 0) {
        game = answered.success
        lines.push({ action: 'answer', args: [], state: observe(index, progress, game) })
      }
    } else if (roll() < 0.002) {
      // Restarting a server the incident did not pick answers nothing and is not a step.
      const other = game.nodes.find(
        (node) => node.type === 'server' && node.id !== incident?.nodeId,
      )
      const restarted = other ? Actions.restart(game, other.id) : null
      if (restarted && Result.isSuccess(restarted)) game = restarted.success
    }
    const from = game
    const n = Math.floor(roll() * (MAX_STEPS + 1))
    for (let i = 0; i < n; i += 1) game = step(game, STEP_SECONDS).game
    const ledger = solveFlow(game)
    const met = objective.met(game, ledger)
    const next = advanceSandbox(sandbox, progress, from, game, ledger, n * STEP_SECONDS)
    game = next.game
    progress = next.progress
    lines.push({ action: 'tick', args: [n, met], state: observe(index, progress, game) })
  }
  return lines
}

for (const [at, [name, id, answer, setup]] of CASES.entries())
  test(`${name}: Sandbox progress follows the sandbox_progress model`, () => {
    const seen = new Set<string>()
    for (let seed = 1; seed <= 8; seed++) {
      const lines = play(id, answer, setup, at * 100 + seed)
      for (const line of lines)
        seen.add(`${line.action ?? 'init'} ${String(line.state?.['incident'])}`)
      expect(traceRefusal('sandbox_progress.spock', 'played', lines)).toBeNull()
    }
    expect(seen).toContain('tick Running')
  }, 120_000)
