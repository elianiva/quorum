import { bottleneckOf, solveFlow } from '@quorum/simulation/solve'
import type { Game } from '@quorum/simulation/state'
import { step } from '@quorum/simulation/step'
import { measure, nodesOf } from './lab/measure.ts'
import { routeLinks, type RoutedLink } from './routing.ts'
import { BIG_LINKS, STRESS_LINKS, bigBoard, bigNodes, stressBoard, stressNodes } from './stress.ts'
import { tidy } from './tidy.ts'

const time = (name: string, run: () => void, samples = 30): void => {
  for (let index = 0; index < 3; index += 1) run()
  const times: Array<number> = []
  for (let index = 0; index < samples; index += 1) {
    const start = performance.now()
    run()
    times.push(performance.now() - start)
  }
  times.sort((a, b) => a - b)
  const at = (share: number) => (times[Math.floor(share * (times.length - 1))] as number).toFixed(2)
  console.log(`${name.padEnd(36)} median ${at(0.5).padStart(8)} ms   p90 ${at(0.9).padStart(8)} ms`)
}

const stress = stressNodes()
const nodes = bigNodes()
time('routeLinks, stress board (16 Nodes)', () => routeLinks(stress, STRESS_LINKS))
time('routeLinks, big board (61 Nodes)', () => routeLinks(nodes, BIG_LINKS), 10)

let game = bigBoard()
for (let index = 0; index < 50; index += 1) game = step(game, 0.1).game
solveFlow(game)
time('solveFlow, big board', () => solveFlow({ ...game }))
time('step, big board', () => step({ ...game }, 0.1))
time('bottleneckOf, big board', () => bottleneckOf(game), 10)

const tidied = (name: string, board: Game, links: ReadonlyArray<RoutedLink>): void => {
  const nodes = nodesOf(board)
  time(`tidy, ${name}`, () => tidy(nodes, links, ['all', 'a', 'b', 'c']))
  const { hops, back, width, height } = measure(
    nodes,
    links,
    tidy(nodes, links, ['all', 'a', 'b', 'c']),
  )
  console.log(`${''.padEnd(36)} ${hops} line hops, ${back} back links, ${width} × ${height} px`)
}
tidied('stress board', stressBoard(), STRESS_LINKS)
tidied('big board', bigBoard(), BIG_LINKS)
