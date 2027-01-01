import { canRaise } from './actions.ts'
import type { Limit } from './capacity.ts'
import { COMPONENTS, KINDS, PRICING_FROM_STAGE, RUNTIMES, type RequestKind } from './catalog.ts'
import { nodeLabel } from './labels.ts'
import type { Ledger } from './ledger.ts'
import {
  drawerSize,
  eraOf,
  has,
  hasPricing,
  isDown,
  nextEra,
  researchAffordable,
} from './lookups.ts'
import { studyCount } from './study-machine.ts'
import type { Game, GameNode } from './state.ts'
import { activeIncident } from './state.ts'

const CREDIT_WARNING = 120

export type AdviceFrom =
  | 'cloud'
  | 'monitoring'
  | 'vendor'
  | 'investor'
  | 'finance'
  | 'customers'
  | 'mentor'

export interface AdviceAction {
  readonly id: string
  readonly label: string
}

type Node = { readonly node: string }
type Nothing = Record<never, never>

export type AdviceVars = {
  readonly credits: Node
  readonly memory: Node
  readonly 'memory-shared': Node
  readonly workers: Node
  readonly 'workers-pool': Node & { readonly runtime: string }
  readonly connections: Nothing
  readonly network: Node
  readonly disk: Node
  readonly cpu: Node
  readonly throughput: Node
  readonly limit: Node
  readonly drawer: Nothing
  readonly collect: Nothing
  readonly failed: Node
  readonly restarting: Node
  readonly 'slow-query-fix': Nothing
  readonly 'slow-query': Nothing
  readonly 'failing-writes': { readonly kind: string }
  readonly failing: { readonly kind: string }
  readonly stranded: Node
  readonly draining: Node
  readonly negative: Nothing
  readonly round: { readonly round: string }
  readonly research: Nothing
  readonly guidance: Nothing
  readonly ipo: { readonly users: string }
  readonly grow: { readonly round: string; readonly users: string }
}

export type AdviceTopic = keyof AdviceVars

export interface Advice {
  readonly key: string
  readonly from: AdviceFrom
  readonly subject: string
  readonly text: string
  readonly topic: AdviceTopic
  readonly vars: Readonly<Record<string, string>>
  readonly actions: ReadonlyArray<AdviceAction>
}

const advice = <T extends AdviceTopic>(
  key: string,
  from: AdviceFrom,
  subject: string,
  text: string,
  topic: T,
  vars: AdviceVars[T],
  actions: ReadonlyArray<AdviceAction> = [],
): Advice => ({ key, from, subject, text, topic, vars, actions })

const limitAdvice = (game: Game, node: GameNode, limit: Limit): Advice => {
  const name = nodeLabel(game, node)
  const key = (kind: string) => `${kind}:${limit}:${node.id}`
  const cloud = cloudActions(game, node.id)
  const alerts = alertActions(node.id)
  switch (limit) {
    case 'credits':
      return advice(
        key('cloud'),
        'cloud',
        `${name}: CPU credits exhausted`,
        `${name} ran out of CPU credits and is throttled to 20%. Resize it, or switch it off Burstable.`,
        'credits',
        { node: name },
        cloud,
      )
    case 'memory':
      return advice(
        key('cloud'),
        'cloud',
        `${name}: out of memory, swapping`,
        node.localDb
          ? `${name} is out of RAM and swapping: Postgres shares the box. Place a Database and link to it.`
          : `${name} is out of RAM and swapping. Resize it, pick the Memory family, or shrink the pool.`,
        node.localDb ? 'memory-shared' : 'memory',
        { node: name },
        cloud,
      )
    case 'workers':
      return RUNTIMES[node.runtime].pool
        ? advice(
            key('monitoring'),
            'monitoring',
            `${name}: all workers busy`,
            `Every ${RUNTIMES[node.runtime].name} worker on ${name} is busy, mostly waiting. Raise the pool, or speed up the database.`,
            'workers-pool',
            { node: name, runtime: RUNTIMES[node.runtime].name },
            alerts,
          )
        : advice(
            key('monitoring'),
            'monitoring',
            `${name}: all workers busy`,
            `Every worker on ${name} is busy, mostly waiting on the database.`,
            'workers',
            { node: name },
            alerts,
          )
    case 'connections':
      return advice(
        key('monitoring'),
        'monitoring',
        'Postgres is refusing connections',
        'Postgres is refusing connections: too many app processes hold pools. Shrink pools or add a Connection Pooler.',
        'connections',
        {},
        alertActions(),
      )
    case 'network':
      return advice(
        key('cloud'),
        'cloud',
        `${name}: network at line rate`,
        `${name} is sending as many bytes as its network card moves. Resize it, or add a copy behind a Load Balancer.`,
        'network',
        { node: name },
        cloud,
      )
    case 'disk':
      return advice(
        key('cloud'),
        'cloud',
        `${name}: no RAM left for its buffer cache`,
        `${name} has no RAM left for its working set and its connections, so reads hit disk. Resize it, pick the Memory family, or hold fewer connections.`,
        'disk',
        { node: name },
        cloud,
      )
    case 'cpu':
      return advice(
        key('cloud'),
        'cloud',
        `${name}: CPU at 100%`,
        `${name} is out of CPU. Resize it, or add a copy behind a Load Balancer.`,
        'cpu',
        { node: name },
        cloud,
      )
    case 'throughput':
      return advice(
        key('monitoring'),
        'monitoring',
        `${name}: past its throughput`,
        `${name} is past its throughput.`,
        'throughput',
        { node: name },
        alerts,
      )
    case 'none':
      return advice(
        key('monitoring'),
        'monitoring',
        `${name} limits the design`,
        `${name} limits the design.`,
        'limit',
        { node: name },
        alerts,
      )
  }
}

const strandedHint = (kind: RequestKind): string => {
  switch (kind) {
    case 'write':
      return 'Writes need the primary Database: a replica cannot take them.'
    default:
      return 'Check the links.'
  }
}

const SHOW = (id: string): AdviceAction => ({ id: `show:${id}`, label: 'Show on Board' })

export const cloudActions = (game: Game, nodeId: string): ReadonlyArray<AdviceAction> => {
  const node = game.nodes.find((entry) => entry.id === nodeId)
  return [
    SHOW(nodeId),
    { id: `resize:${nodeId}`, label: 'Resize' },
    { id: `quota:${nodeId}`, label: 'Raise quota' },
    ...(node && hasPricing(node) && game.stage >= PRICING_FROM_STAGE
      ? [{ id: `reserved:${nodeId}`, label: 'Switch to Reserved' }]
      : []),
    { id: 'ack', label: 'Acknowledge' },
  ]
}

export const alertActions = (nodeId: string | null = null): ReadonlyArray<AdviceAction> => [
  ...(nodeId === null ? [] : [SHOW(nodeId)]),
  { id: 'ack', label: 'Acknowledge' },
  { id: 'mute', label: 'Mute for 1 h' },
]

const atLimit = (entry: Ledger['nodes'][string]): boolean =>
  entry.utilization >= 1 || entry.swapping || entry.throttled || entry.disk

export const nextAdvice = (game: Game, ledger: Ledger): Advice => {
  const stripe = has(game, 'stripe')
  if (!stripe && game.pending >= drawerSize(game, ledger.revenue) * 0.98)
    return advice(
      'vendor:drawer',
      'vendor',
      'Your payout drawer is full',
      'The Payments drawer is full and revenue is spilling. Click Payments to collect.',
      'drawer',
      {},
    )
  if (!stripe && game.pending > 5 && game.cash < 100)
    return advice(
      'vendor:collect',
      'vendor',
      'Revenue waiting to be collected',
      'Click Payments to collect your revenue.',
      'collect',
      {},
    )
  const failed = game.nodes.find((node) => node.life._tag === 'Stopped')
  if (failed) {
    const name = nodeLabel(game, failed)
    return advice(
      `monitoring:failed:${failed.id}`,
      'monitoring',
      `${name} failed`,
      `${name} failed. Select it and click Replace, or wait for the provider.`,
      'failed',
      { node: name },
      alertActions(failed.id),
    )
  }
  const restarting = game.nodes.find((node) => node.life._tag === 'Restarting')
  if (restarting) {
    const name = nodeLabel(game, restarting)
    return advice(
      `monitoring:restart:${restarting.id}`,
      'monitoring',
      `${name} is restarting`,
      `${name} is restarting. Requests fail until it is up.`,
      'restarting',
      { node: name },
      alertActions(restarting.id),
    )
  }
  if (activeIncident(game)?.kind === 'slow-query')
    return has(game, 'query-analysis')
      ? advice(
          'monitoring:slow-query',
          'monitoring',
          'A query has no index',
          'A query has no index and the Database scans whole tables. Select it and click Add index.',
          'slow-query-fix',
          {},
          alertActions(),
        )
      : advice(
          'monitoring:slow-query',
          'monitoring',
          'A query has no index',
          'A query has no index and the Database scans whole tables. Research Query analysis, or put a Cache in front.',
          'slow-query',
          {},
          alertActions(),
        )
  const failing = ledger.failing[0]
  if (failing)
    return advice(
      `monitoring:failing:${failing}`,
      'monitoring',
      `${KINDS[failing].label} requests are failing`,
      `${KINDS[failing].label} requests fail. ${strandedHint(failing)}`,
      failing === 'write' ? 'failing-writes' : 'failing',
      { kind: KINDS[failing].label },
      alertActions(),
    )
  const stranded = game.nodes.find((node) => (ledger.nodes[node.id]?.stranded ?? 0) > 0.01)
  if (stranded) {
    const name = nodeLabel(game, stranded)
    return advice(
      `monitoring:stranded:${stranded.id}`,
      'monitoring',
      `${name}: requests with nowhere to go`,
      `${name} has requests with nowhere to go. Link it to something that takes them.`,
      'stranded',
      { node: name },
      alertActions(stranded.id),
    )
  }
  const draining = game.nodes.find((node) => {
    const rate = ledger.nodes[node.id]?.resources.creditsCoreSeconds?.rate ?? 0
    return node.credits >= 1 && rate < 0 && node.credits / -rate < CREDIT_WARNING
  })
  if (draining) {
    const name = nodeLabel(game, draining)
    return advice(
      `cloud:draining:${draining.id}`,
      'cloud',
      `${name}: CPU credits nearly gone`,
      `${name} runs out of CPU credits soon and drops to 20% CPU. Switch it to General or resize it.`,
      'draining',
      { node: name },
      cloudActions(game, draining.id),
    )
  }
  const limited = game.nodes
    .filter((node) => COMPONENTS[node.type].limiting && !isDown(node))
    .map((node) => [node, ledger.nodes[node.id]] as const)
    .filter(([, entry]) => entry !== undefined && atLimit(entry))
    .toSorted((a, b) => (b[1]?.utilization ?? 0) - (a[1]?.utilization ?? 0))[0]
  if (limited)
    return limitAdvice(game, limited[0], (limited[1]?.limit as Limit | undefined) ?? 'none')
  if (game.cash < 0)
    return advice(
      'finance:negative',
      'finance',
      'Your balance is negative',
      'Cash is negative. Sell Nodes you do not need, or grow revenue.',
      'negative',
      {},
    )
  const next = nextEra(game)
  if (next && canRaise(game))
    return advice(
      `investor:round:${game.stage}`,
      'investor',
      `${next.name} term sheet`,
      `Investors are calling. Take or decline the ${next.name} round.`,
      'round',
      { round: next.name },
      [
        { id: 'raise', label: 'Raise' },
        { id: 'decline', label: 'Decline' },
      ],
    )
  const studied = game.researched.filter((id) => id !== `lang-${game.founding.language}`)
  if (researchAffordable(game) && studyCount(game.studies) === 0 && studied.length < 3)
    return advice(
      'mentor:research',
      'mentor',
      'Start a Study',
      'Open Research and queue a Study. It takes Insight as it runs.',
      'research',
      {},
    )
  if (!next)
    return advice(
      'finance:guidance',
      'finance',
      'Guidance for this quarter',
      'Meet the guidance you set for this quarter.',
      'guidance',
      {},
    )
  if (next.name === 'Public')
    return advice(
      'mentor:ipo',
      'mentor',
      'Going public',
      `Grow to ${eraOf(game).raiseAt.toLocaleString('en-US')} users and clear the IPO checklist to go public.`,
      'ipo',
      { users: eraOf(game).raiseAt.toLocaleString('en-US') },
    )
  return advice(
    `mentor:grow:${game.stage}`,
    'mentor',
    `On the way to ${next.name}`,
    `Grow to ${eraOf(game).raiseAt.toLocaleString('en-US')} users to raise the ${next.name} round.`,
    'grow',
    { round: next.name, users: eraOf(game).raiseAt.toLocaleString('en-US') },
  )
}
