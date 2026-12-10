import type { ComponentId } from '@quorum/simulation/catalog'
import { link, node } from '@quorum/simulation/company'
import { normalizeOrdinals } from '@quorum/simulation/labels'
import { designGame, freeSandbox } from '@quorum/simulation/sandbox'
import type { Game } from '@quorum/simulation/state'
import { CARD_W, boxOf, freeSpot, heightOf } from './geometry.ts'
import type { RoutedLink, RoutedNode } from './routing.ts'

type StressZone = 'a' | 'b' | 'c'

const DROPS: ReadonlyArray<readonly [string, ComponentId, number, number, StressZone]> = [
  ['users', 'users', 120, 280, 'a'],
  ['server', 'server', 440, 280, 'a'],
  ['analytics', 'analytics', 760, 520, 'a'],
  ['payments', 'payments', 440, 540, 'a'],
  ['n1', 'database', 760, 280, 'a'],
  ['n2', 'pooler', 600, 400, 'a'],
  ['n3', 'cache', 600, 160, 'a'],
  ['n4', 'search', 760, 480, 'a'],
  ['n5', 'waf', 180, 420, 'a'],
  ['n6', 'lb', 280, 280, 'a'],
  ['n7', 'server', 440, 140, 'b'],
  ['n8', 'storage', 760, 620, 'a'],
  ['n9', 'server', 440, 0, 'a'],
  ['n10', 'server', 440, -140, 'b'],
  ['n11', 'queue', 760, 40, 'a'],
  ['n12', 'worker', 1040, 40, 'a'],
  ['n13', 'autoscaler', 440, 80, 'a'],
  ['n14', 'autoscaler', 720, 80, 'a'],
  ['n15', 'psp', 760, 760, 'a'],
  ['n16', 'cdn', 180, 140, 'a'],
  ['n17', 'replica', 1080, 120, 'a'],
  ['n18', 'replica', 1080, -20, 'a'],
  ['n19', 'replica', 1080, -160, 'a'],
  ['n20', 'replica', 1080, -300, 'a'],
  ['n21', 'llm', 760, 900, 'a'],
  ['n22', 'warehouse', 1040, 620, 'a'],
]

export const STRESS_LINKS: ReadonlyArray<RoutedLink> = [
  { from: 'server', to: 'analytics' },
  { from: 'n1', to: 'analytics' },
  { from: 'server', to: 'n2' },
  { from: 'n2', to: 'analytics' },
  { from: 'n2', to: 'n3' },
  { from: 'n3', to: 'n1' },
  { from: 'n3', to: 'analytics' },
  { from: 'server', to: 'n4' },
  { from: 'n4', to: 'analytics' },
  { from: 'n5', to: 'analytics' },
  { from: 'n5', to: 'n6' },
  { from: 'n6', to: 'server' },
  { from: 'n6', to: 'n7' },
  { from: 'n7', to: 'analytics' },
  { from: 'n7', to: 'n2' },
  { from: 'n7', to: 'n4' },
  { from: 'n6', to: 'analytics' },
  { from: 'server', to: 'n8' },
  { from: 'n7', to: 'n8' },
  { from: 'n8', to: 'analytics' },
  { from: 'n6', to: 'n9' },
  { from: 'n9', to: 'analytics' },
  { from: 'n9', to: 'n2' },
  { from: 'n9', to: 'n4' },
  { from: 'n9', to: 'n8' },
  { from: 'n6', to: 'n10' },
  { from: 'n10', to: 'analytics' },
  { from: 'n10', to: 'n2' },
  { from: 'n10', to: 'n4' },
  { from: 'n10', to: 'n8' },
  { from: 'n11', to: 'n12' },
  { from: 'server', to: 'n11' },
  { from: 'n7', to: 'n11' },
  { from: 'n9', to: 'n11' },
  { from: 'n10', to: 'n11' },
  { from: 'n11', to: 'analytics' },
  { from: 'n12', to: 'analytics' },
  { from: 'server', to: 'n13' },
  { from: 'n7', to: 'n13' },
  { from: 'n9', to: 'n13' },
  { from: 'n10', to: 'n13' },
  { from: 'n12', to: 'n14' },
  { from: 'server', to: 'n15' },
  { from: 'n7', to: 'n15' },
  { from: 'n9', to: 'n15' },
  { from: 'n10', to: 'n15' },
  { from: 'n15', to: 'analytics' },
  { from: 'n12', to: 'n2' },
  { from: 'users', to: 'n16' },
  { from: 'n16', to: 'n5' },
  { from: 'n16', to: 'analytics' },
  { from: 'server', to: 'n17' },
  { from: 'n7', to: 'n17' },
  { from: 'n9', to: 'n17' },
  { from: 'n10', to: 'n17' },
  { from: 'server', to: 'n18' },
  { from: 'n7', to: 'n18' },
  { from: 'n9', to: 'n18' },
  { from: 'n10', to: 'n18' },
  { from: 'server', to: 'n19' },
  { from: 'n7', to: 'n19' },
  { from: 'n9', to: 'n19' },
  { from: 'n10', to: 'n19' },
  { from: 'server', to: 'n20' },
  { from: 'n7', to: 'n20' },
  { from: 'n9', to: 'n20' },
  { from: 'n10', to: 'n20' },
  { from: 'n17', to: 'analytics' },
  { from: 'n18', to: 'analytics' },
  { from: 'n19', to: 'analytics' },
  { from: 'n20', to: 'analytics' },
  { from: 'server', to: 'n21' },
  { from: 'n7', to: 'n21' },
  { from: 'n9', to: 'n21' },
  { from: 'n10', to: 'n21' },
  { from: 'n21', to: 'analytics' },
  { from: 'server', to: 'n22' },
  { from: 'n7', to: 'n22' },
  { from: 'n9', to: 'n22' },
  { from: 'n10', to: 'n22' },
  { from: 'n22', to: 'analytics' },
]

export type StressNode = RoutedNode & Readonly<{ zone: StressZone }>

const SCALE = 2

export const stressNodes = (): ReadonlyArray<StressNode> =>
  DROPS.reduce<ReadonlyArray<StressNode>>((nodes, [id, type, x, y, zone]) => {
    const spot = freeSpot(nodes.map(boxOf), {
      x: Math.round(x * SCALE),
      y: Math.round(y * SCALE),
      w: CARD_W,
      h: heightOf(type),
    })
    return [...nodes, { id, type, ...spot, zone }]
  }, [])

export const stressBoard = (): Game =>
  normalizeOrdinals({
    ...freeSandbox(),
    users: 789_222,
    nodes: stressNodes().map((entry) =>
      node(entry.id, entry.type, entry.x, entry.y, { zone: entry.zone }),
    ),
    links: STRESS_LINKS.map((entry) => link(entry.from, entry.to)),
  })

/* The big board is a content Design: a food delivery marketplace in `content/designs.qm`. */
export const bigBoard = (): Game => designGame('delivery')

export const BIG_LINKS: ReadonlyArray<RoutedLink> = bigBoard().links.map(({ from, to }) => ({
  from,
  to,
}))

export const bigNodes = (): ReadonlyArray<RoutedNode> =>
  bigBoard().nodes.map(({ id, type, x, y }) => ({ id, type, x, y }))
