import type { CostCause, CostLine, Limit, Receipt, WorkUnit } from './capacity.ts'
import * as S from './catalog.ts'
import type { Kind, RequestKind } from './catalog.ts'
import { ERROR_CAUSES } from './distribution.ts'
import {
  goToMarketShareOf,
  marketOf,
  mixOf,
  payloadFactor,
  queryFactor,
  subscriptionsOf,
  valueFactor,
} from './features.ts'
import { insightPerk, stealOf, ventureOf } from './founding.ts'
import type { Ledger, NodeLedger, NodeStatus, ServiceLedger } from './ledger.ts'
import { causeOf, warmOf } from './life.ts'
import {
  burnOf,
  burnSharesOf,
  clusterOf,
  dataGroupOf,
  databasesOfGroup,
  engineOf,
  costIndexOf,
  flatScale,
  inCluster,
  isDown,
  meshOf,
  primaryOf,
  rampedOf,
  storageBands,
  storageRequestBurnOf,
  syncStalled,
  syncWaitMs,
  topologyOfGroup,
  usersOfGroup,
  zoneMs,
} from './lookups.ts'
import { provisioned } from './parts.ts'
import { hotDataGb } from './rule-kit.ts'
import { isGlobal, userRoutes } from './regions.ts'
import { demandOf, forecastPeakOf } from './solve-demand.ts'
import {
  type Graph,
  delegates,
  edgeOf,
  graphOf,
  offloads,
  samplingMsOf,
  samplingOf,
} from './solve-graph.ts'
import type { Game } from './state.ts'
import { activeIncident } from './state.ts'
import {
  badDeployShareOf,
  blastService,
  buggy,
  dataStaffed,
  failsKind,
  payrollOf,
  serviceOf,
  serviceOfKind,
  servedKinds,
} from './team.ts'

/** Where a block of figures is in the Solver's memory: its address and its length. */
type Slice = readonly [at: number, length: number]

type Exports = Readonly<{
  memory: Readonly<{ buffer: ArrayBuffer }>
  blood_alloc: (bytes: number, align: number) => number
  blood_free: (at: number, bytes: number) => void
  scalar_len: () => number
  node_field_len: () => number
  catalog_hash: () => number
  solver_open: () => bigint
  design_set: (...args: [bigint, ...ReadonlyArray<number>]) => number
  design_touch: (handle: bigint, healthChecked: number, time: number) => number
  solve_run: (...args: [bigint, ...ReadonlyArray<number>]) => number
  bottleneck_run: (handle: bigint) => number
  ledger_len: (handle: bigint) => number
  ledger_take: (handle: bigint, at: number, length: number) => void
}>

const FUNCTIONS = [
  'blood_alloc',
  'blood_free',
  'scalar_len',
  'node_field_len',
  'catalog_hash',
  'solver_open',
  'design_set',
  'design_touch',
  'solve_run',
  'bottleneck_run',
  'ledger_len',
  'ledger_take',
] as const

/** One Solver instance, its state inside the module, and the memory the host writes to. */
type Solver = Readonly<{
  exports: Exports
  handle: bigint
  blocks: Map<Block, { at: number; bytes: number }>
}>

let solver: Solver | null = null
let instantiate: (() => Readonly<Record<string, unknown>>) | null = null

export const installSolver = (create: () => Readonly<Record<string, unknown>>): void => {
  solver = opened(create())
  instantiate = create
  converged = new WeakSet()
  compiled = null
}

const opened = (exports: Readonly<Record<string, unknown>>): Solver => {
  const memory = exports['memory']
  if (typeof memory !== 'object' || memory === null || !('buffer' in memory))
    throw new Error('The solver exports no memory.')
  for (const name of FUNCTIONS)
    if (typeof exports[name] !== 'function') throw new Error(`The solver exports no ${name}.`)
  const typed = exports as Exports
  if (typed.scalar_len() !== SCALARS)
    throw new Error(
      `The solver has ${typed.scalar_len()} scalar slots; the host writes ${SCALARS}.`,
    )
  if (typed.node_field_len() !== NODE_FIELDS)
    throw new Error(
      `The solver reads ${typed.node_field_len()} Node fields; the host writes ${NODE_FIELDS}.`,
    )
  return { exports: typed, handle: typed.solver_open(), blocks: new Map() }
}

export const solverCatalogHash = (): number => installed().exports.catalog_hash()

const installed = (): Solver => {
  if (solver === null) throw new Error('No Solver is installed. Call installSolver first.')
  return solver
}

const guarded = <T>(body: (solver: Solver) => T): T => {
  const current = installed()
  try {
    return body(current)
  } catch (error) {
    if (error instanceof Error && error.name === 'RuntimeError' && instantiate !== null) {
      solver = opened(instantiate())
      converged = new WeakSet()
      compiled = null
    }
    throw error
  }
}

const ALL: ReadonlyArray<Kind> = [...S.REQUEST_KINDS, ...S.BACKEND_KINDS]
const NK = ALL.length
const NR = S.REQUEST_KINDS.length

type Block = 'design' | 'inputs' | 'research' | 'ledger'

const SLOT = {
  users: 0,
  seed: 1,
  time: 2,
  sandbox: 3,
  scenarioTasks: 4,
  incidentNode: 5,
  size: 6,
  workers: 7,
  replicas: 8,
  runtime: 9,
  framework: 10,
  family: 11,
  compress: 12,
  localDb: 13,
  leak: 14,
  credits: 15,
  concurrency: 16,
  pm: 17,
  gogc: 18,
  collector: 19,
  recycle: 20,
  warm: 21,
  down: 22,
  zone: 23,
  region: 24,
  dbEngine: 25,
  boost: 26,
  inflight: 27,
  sampling: 28,
  hashing: 29,
  delegated: 30,
  local: 31,
  offloaded: 32,
  worker: 33,
  pod: 34,
  mesh: 35,
  typeCode: 36,
  id: 37,
  incident: 38,
  shards: 39,
  shardKey: 40,
  iops: 41,
  keep: 42,
  topology: 43,
  depth: 44,
  connections: 45,
  usersInGroup: 46,
  serviceIndexes: 47,
  stage: 48,
  venture: 49,
  fixedMix: 50,
  scenarioDaily: 51,
  variant: 52,
  policy: 53,
  sticky: 54,
  fanout: 55,
  mode: 56,
  materialized: 57,
  sync: 58,
  ryw: 59,
  certUntil: 60,
  rateLimit: 61,
  burst: 62,
  maxLength: 63,
  dlq: 64,
  attempts: 65,
  blast: 66,
  buggy: 67,
  databasesInGroup: 68,
  syncStalled: 69,
  primary: 70,
  poisoned: 71,
  transactions: 72,
  samplingMs: 73,
  downOom: 74,
  fixes: 75,
  r2: 76,
  archived: 77,
  searchVariant: 78,
  searchShards: 79,
  heap: 80,
  searchReplicas: 81,
  refresh: 82,
  secondProvider: 83,
  gpu: 84,
  gpuModel: 85,
  precision: 86,
  batch: 87,
  quorumN: 88,
  quorumR: 89,
  quorumW: 90,
  lost: 91,
  spread: 92,
  dataStaffed: 93,
  cacheEngine: 94,
  ttl: 95,
  swr: 96,
  earlyExpiry: 97,
  coalesce: 98,
  cacheStrategy: 99,
  split: 100,
  paranoia: 101,
  underAttack: 102,
  incidentStarted: 103,
  incidentRegion: 104,
  chaosTarget: 105,
  ramped: 106,
  cluster: 107,
  deployShare: 108,
  deployKinds: 109,
  runtimeFailure: 110,
  indexType: 111,
  staleUntil: 112,
  cacheKey: 113,
  presence: 114,
  backoff: 115,
  clustering: 116,
  warming: 117,
  incidentThrottled: 118,
  partitions: 119,
  acks: 120,
  retain: 121,
  keyed: 122,
  authEdge: 123,
  merge: 124,
  shut: 125,
  data: 126,
  subscriptions: 127,
  sampleRate: 128,
  insightPerk: 129,
  burn: 130,
  retrieval: 131,
  storeGet: 132,
  storePut: 133,
  costIndex: 134,
  egressFactor: 135,
  salaries: 136,
  shareCompute: 137,
  shareData: 138,
  shareStorage: 139,
  shareObservability: 140,
  serviceCount: 141,
  syncWait: 142,
  iopsFactor: 143,
  steal: 144,
  shed: 145,
  degrade: 146,
} as const
const SCALARS = Object.keys(SLOT).length
const NODE_FIELDS = 14
const EDGE_FIELDS = 10
const ROUTE_FIELDS = 4
const LINK_FIELDS = 4
const FIGURE = Float64Array.BYTES_PER_ELEMENT
const INDEX = Int32Array.BYTES_PER_ELEMENT

const MODES = ['session', 'transaction', 'statement']
const POLICIES = ['weighted', 'round-robin', 'least-conn', 'p2c', 'hash']
const RETRIES = ['none', 'naive', 'backoff']
const POOLING = ['static', 'dynamic', 'ondemand']
const COLLECTORS = ['g1', 'parallel', 'zgc']
const SHARD_KEYS = ['hash', 'range', 'tenant', 'region']
const IOPS = ['general', 'provisioned']
const RETENTION = ['keep', 'archive', 'delete']
const TOPOLOGY = ['single', 'multi', 'sharded']

const positions = new WeakMap<object, ReadonlyMap<string, number>>()

const positionOf = (source: ReadonlyArray<string> | object, value: string): number => {
  let map = positions.get(source)
  if (!map) {
    const names: ReadonlyArray<string> = Array.isArray(source) ? source : Object.keys(source)
    const built = new Map<string, number>()
    names.forEach((name, index) => {
      if (!built.has(name)) built.set(name, index)
    })
    map = built
    positions.set(source, map)
  }
  return map.get(value) ?? -1
}

const indexIn = (source: ReadonlyArray<string> | object, value: string): number =>
  Math.max(0, positionOf(source, value))

const bit = (index: number): number => Number(1n << BigInt(index))

/* There are more kinds than an int32 has bits, so the mask is built in two halves. */
const kindMask = (kinds: ReadonlyArray<Kind>): number => {
  let low = 0
  let high = 0
  for (const kind of kinds) {
    const index = positionOf(ALL, kind)
    if (index >= 32) high |= 1 << (index - 32)
    else if (index >= 0) low |= 1 << index
  }
  return (high >>> 0) * 0x1_0000_0000 + (low >>> 0)
}
const EVERY_KIND = Number((1n << BigInt(NK)) - 1n)

const ALIGN = 16

/** The Solver's memory for `block`, at least `bytes` long. A longer block replaces a shorter one. */
const room = ({ exports, blocks }: Solver, block: Block, bytes: number): number => {
  const held = blocks.get(block)
  if (held && held.bytes >= bytes) return held.at
  if (held) exports.blood_free(held.at, held.bytes)
  const spare = Math.max(ALIGN, bytes * 2)
  // An address past 2 GiB comes back negative.
  const at = exports.blood_alloc(spare, ALIGN) >>> 0
  blocks.set(block, { at, bytes: spare })
  return at
}

/** The figures of a block at `at` between two indices, as a pair of export arguments. */
const slice = (at: number, from: number, to: number): Slice => [at + from * FIGURE, to - from]

const setDesign = (solver: Solver, game: Game, design: Graph): number => {
  const nodes = game.nodes.length
  const edges = design.edges.length
  // The Links, the Nodes, and the edges are figures; the outgoing edges of each Node are integers.
  const nodesAt = game.links.length * LINK_FIELDS
  const edgesAt = nodesAt + nodes * NODE_FIELDS
  const length = edgesAt + edges * EDGE_FIELDS
  let leaving = 0
  for (const outs of design.out.values()) leaving += outs.length
  const at = room(solver, 'design', length * FIGURE + (nodes + 1 + leaving) * INDEX)
  const { buffer } = solver.exports.memory
  const figures = new Float64Array(buffer, at, length)
  const startsAt = at + length * FIGURE
  const outsAt = startsAt + (nodes + 1) * INDEX
  const starts = new Int32Array(buffer, startsAt, nodes + 1)
  const outEdges = new Int32Array(buffer, outsAt, leaving)
  game.nodes.forEach((node, index) => {
    const base = nodesAt + index * NODE_FIELDS
    figures[base] = positionOf(S.COMPONENT_IDS, node.type)
    figures[base + 1] = isDown(node) ? 1 : 0
    figures[base + 2] = node.sticky ? 1 : 0
    figures[base + 3] = indexIn(POLICIES, node.policy)
    figures[base + 4] = node.ttl
    figures[base + 5] = node.checkEvery
    figures[base + 6] = node.deepCheck ? 1 : 0
    figures[base + 7] = node.type === 'replica' ? 1 : 0
    figures[base + 8] = node.type === 'replica' && primaryOf(game, node) !== undefined ? 1 : 0
    figures[base + 9] = node.service._tag === 'Draining' ? 1 : 0
    figures[base + 10] = node.downAt
    figures[base + 11] = isDown(node) && causeOf(node.life) === 'restart' ? 1 : 0
    const served = servedKinds(game, node)
    figures[base + 12] = served === null ? EVERY_KIND : kindMask(served)
    figures[base + 13] = node.type === 'lb' && node.variant === 'l4' ? 1 : 0
  })

  const slotOf = design.at
  design.edges.forEach((edge, index) => {
    const base = edgesAt + index * EDGE_FIELDS
    figures[base] = slotOf.get(edge.from.id) ?? -1
    figures[base + 1] = edge.toAt
    figures[base + 2] = edge.link.kinds ? kindMask(edge.link.kinds) : EVERY_KIND
    figures[base + 3] = positionOf(RETRIES, edge.policy.retry)
    figures[base + 4] = edge.policy.timeout
    figures[base + 5] = edge.policy.open ? 1 : 0
    figures[base + 6] = edge.policy.bulkhead ? 1 : 0
    figures[base + 7] = edge.policy.hedge ? 1 : 0
    figures[base + 8] = edge.link.failure
    const crossRegion =
      edge.from.region !== edge.to.region && !isGlobal(edge.from) && !isGlobal(edge.to)
    figures[base + 9] = crossRegion ? 2 : zoneMs(edge.from, edge.to) > 0 ? 1 : 0
  })

  let left = 0
  game.nodes.forEach((node, index) => {
    starts[index] = left
    for (const edge of design.out.get(node.id) ?? []) {
      outEdges[left] = edge.index
      left += 1
    }
  })
  starts[nodes] = left

  game.links.forEach((link, index) => {
    const base = index * LINK_FIELDS
    figures[base] = slotOf.get(link.from) ?? -1
    figures[base + 1] = slotOf.get(link.to) ?? -1
    figures[base + 2] = edgeOf(design, link.from, link.to)?.index ?? -1
    figures[base + 3] = link.breaker ? 1 : 0
  })
  return solver.exports.design_set(
    solver.handle,
    ...slice(at, nodesAt, edgesAt),
    ...slice(at, edgesAt, length),
    startsAt,
    nodes + 1,
    outsAt,
    left,
    ...slice(at, 0, nodesAt),
    design.healthChecked ? 1 : 0,
    design.time,
  )
}

const researchBytes = new WeakMap<Game['researched'], Uint8Array>()

const researchBits = (ids: Game['researched']): Uint8Array => {
  let bits = researchBytes.get(ids)
  if (!bits) {
    const researched = new Set(ids)
    bits = new Uint8Array(Math.ceil(S.RESEARCH_IDS.length / 8))
    for (const [index, id] of S.RESEARCH_IDS.entries())
      if (researched.has(id)) bits[index >> 3] = (bits[index >> 3] ?? 0) | (1 << (index & 7))
    researchBytes.set(ids, bits)
  }
  return bits
}

const runSolve = (solver: Solver, game: Game, design: Graph): number => {
  const nodes = game.nodes.length
  const serviceIndexes = game.services.reduce((sum, service) => sum + service.indexes, 0)
  const serviceFixes = new Set(serviceOf(game).fixes)
  const fixes = S.FIXES.reduce(
    (bits, fix, index) => (serviceFixes.has(fix) ? bits + bit(index) : bits),
    0,
  )
  const venture = indexIn(S.VENTURE_IDS, game.founding?.venture ?? 'b2b-saas')
  const costIndex = costIndexOf(game)
  const egressFactor = ventureOf(game).constraint.egress
  const salaries = payrollOf(game)
  const shares = burnSharesOf(game)
  const subscriptions = subscriptionsOf(game)
  const perk = insightPerk(game)
  const staffed = dataStaffed(game) ? 1 : 0
  const incident = activeIncident(game)
  const incidentNode = game.nodes.findIndex((entry) => entry.id === incident?.nodeId)
  const target = chaosTarget(game)
  const chaos = game.nodes.findIndex((entry) => entry.id === target)
  const deploying = incident?.kind === 'bad-deploy'
  const deployShare = deploying ? badDeployShareOf(game, blastService(game)) : 0
  const deployKinds = deploying
    ? S.REQUEST_KINDS.reduce(
        (bits, kind, index) => (failsKind(game, kind) ? bits + bit(index) : bits),
        0,
      )
    : 0
  const runtimeFailure = incident ? (S.RUNTIME_INCIDENT_FAILURES[incident.kind] ?? 0) : 0
  const poisonQueue =
    incident?.kind === 'poison'
      ? game.nodes.find((entry) => entry.id === incident.nodeId)
      : undefined
  const poisoned = new Set(
    poisonQueue && !poisonQueue.dlq
      ? game.links.filter((link) => link.from === poisonQueue.id).map((link) => link.to)
      : [],
  )
  const rates = demandOf(game)
  const routes = userRoutes(game, (node) => (design.routes.get(node.id)?.length ?? 0) > 0)
  const mix = mixOf(game)
  const research = researchBits(game.researched)
  const researchAt = room(solver, 'research', research.length)
  const demandAt = nodes * SCALARS
  const intakeAt = demandAt + NK
  const routesAt = intakeAt + nodes
  const mixAt = routesAt + routes.length * ROUTE_FIELDS
  const valueAt = mixAt + NR
  const payloadAt = valueAt + NR
  const queryAt = payloadAt + NR
  const kindServiceAt = queryAt + S.BACKEND_KINDS.length
  const length = kindServiceAt + NR
  const at = room(solver, 'inputs', length * FIGURE)
  // `room` can move the memory, so the views come after its last call.
  const { buffer } = solver.exports.memory
  new Uint8Array(buffer, researchAt, research.length).set(research)
  const inputs = new Float64Array(buffer, at, length)
  inputs.fill(0)
  // The module reads the Game's figures from the first row.
  if (nodes > 0) {
    inputs[SLOT.users] = game.users
    inputs[SLOT.seed] = game.seed
    inputs[SLOT.time] = game.time
    inputs[SLOT.sandbox] = game.sandbox ? 1 : 0
    inputs[SLOT.scenarioTasks] = game.scenario?.tasks ? 1 : 0
    inputs[SLOT.fixes] = fixes
    inputs[SLOT.incidentNode] = incidentNode
    inputs[SLOT.incidentStarted] = incident?.startedAt ?? 0
    inputs[SLOT.incidentRegion] = incident?.region ? positionOf(S.REGIONS, incident.region) : -1
    inputs[SLOT.chaosTarget] = chaos
    inputs[SLOT.incident] = incident ? positionOf(S.INCIDENT_IDS, incident.kind) + 1 : 0
    inputs[SLOT.serviceIndexes] = serviceIndexes
    inputs[SLOT.stage] = game.stage
    inputs[SLOT.venture] = venture
    inputs[SLOT.fixedMix] = game.fixedMix ? 1 : 0
    inputs[SLOT.scenarioDaily] = game.scenario?.daily ? 1 : 0
    inputs[SLOT.deployShare] = deployShare
    inputs[SLOT.deployKinds] = deployKinds
    inputs[SLOT.incidentThrottled] = incident?.throttled === true ? 1 : 0
    inputs[SLOT.data] = game.data
    inputs[SLOT.subscriptions] = subscriptions
    inputs[SLOT.costIndex] = costIndex
    inputs[SLOT.egressFactor] = egressFactor
    inputs[SLOT.salaries] = salaries
    inputs[SLOT.shareCompute] = shares.compute
    inputs[SLOT.shareData] = shares.data
    inputs[SLOT.shareStorage] = shares.storage
    inputs[SLOT.shareObservability] = shares.observability
    inputs[SLOT.serviceCount] = game.services.length
    inputs[SLOT.insightPerk] = perk
    inputs[SLOT.runtimeFailure] = runtimeFailure
    inputs[SLOT.dataStaffed] = staffed
  }
  game.nodes.forEach((node, index) => {
    const row = index * SCALARS
    const group = dataGroupOf(game, node)
    const data = node.type === 'database' || node.type === 'replica'
    inputs[row + SLOT.size] = node.size
    inputs[row + SLOT.workers] = node.workers
    inputs[row + SLOT.replicas] = node.replicas
    inputs[row + SLOT.runtime] = positionOf(S.RUNTIME_IDS, node.runtime)
    inputs[row + SLOT.framework] = positionOf(S.FRAMEWORK_IDS, node.framework)
    inputs[row + SLOT.family] = positionOf(S.FAMILY_IDS, node.family)
    inputs[row + SLOT.compress] = node.compress ? 1 : 0
    inputs[row + SLOT.localDb] = node.localDb ? 1 : 0
    inputs[row + SLOT.leak] = node.leak
    inputs[row + SLOT.credits] = node.credits
    inputs[row + SLOT.concurrency] = node.concurrency
    inputs[row + SLOT.pm] = indexIn(POOLING, node.pm)
    const gogc = S.GOGC.findIndex((entry) => entry.gogc === node.gogc)
    inputs[row + SLOT.gogc] = gogc < 0 ? 1 : gogc
    inputs[row + SLOT.collector] = indexIn(COLLECTORS, node.collector)
    inputs[row + SLOT.recycle] = node.recycle ? 1 : 0
    inputs[row + SLOT.warm] = warmOf(node.life)
    inputs[row + SLOT.down] = isDown(node) || !provisioned(game, node) ? 1 : 0
    inputs[row + SLOT.zone] = positionOf(S.ZONES, node.zone)
    inputs[row + SLOT.region] = positionOf(S.REGIONS, node.region)
    inputs[row + SLOT.dbEngine] = engineOf(game, node) === 'mysql' ? 1 : 0
    inputs[row + SLOT.sampling] = samplingOf(game, design, node)
    inputs[row + SLOT.samplingMs] = samplingMsOf(design, node)
    inputs[row + SLOT.delegated] = delegates(design, node) ? 1 : 0
    inputs[row + SLOT.offloaded] = offloads(design, node) ? 1 : 0
    inputs[row + SLOT.pod] = inCluster(game, node) ? 1 : 0
    inputs[row + SLOT.mesh] = meshOf(game, node) ? 1 : 0
    inputs[row + SLOT.typeCode] = positionOf(S.COMPONENT_IDS, node.type)
    inputs[row + SLOT.id] = index
    inputs[row + SLOT.shards] = node.shards ?? 1
    inputs[row + SLOT.shardKey] = indexIn(SHARD_KEYS, node.shardKey)
    inputs[row + SLOT.iops] = indexIn(IOPS, node.iops)
    inputs[row + SLOT.keep] = indexIn(RETENTION, node.keep)
    inputs[row + SLOT.topology] = positionOf(
      TOPOLOGY,
      node.type === 'database' ? topologyOfGroup(game, group) : 'single',
    )
    inputs[row + SLOT.depth] = node.depth ?? 0
    inputs[row + SLOT.usersInGroup] = usersOfGroup(game, group)
    inputs[row + SLOT.variant] = node.variant === 'l4' ? 1 : 0
    inputs[row + SLOT.policy] = indexIn(POLICIES, node.policy)
    inputs[row + SLOT.sticky] = node.sticky ? 1 : 0
    inputs[row + SLOT.fanout] = node.fanout === 'push' ? 1 : 0
    inputs[row + SLOT.mode] = indexIn(MODES, node.mode)
    inputs[row + SLOT.materialized] = node.materialized ? 1 : 0
    inputs[row + SLOT.sync] = node.sync ? 1 : 0
    inputs[row + SLOT.ryw] = node.ryw ? 1 : 0
    inputs[row + SLOT.certUntil] = node.certUntil ?? -1
    inputs[row + SLOT.rateLimit] = node.rateLimit ?? 0
    inputs[row + SLOT.burst] = node.burst ?? 0
    inputs[row + SLOT.maxLength] = node.maxLength ?? 0
    inputs[row + SLOT.dlq] = node.dlq ? 1 : 0
    inputs[row + SLOT.attempts] = node.attempts ?? 25
    inputs[row + SLOT.blast] = S.BLAST_FACTOR[S.LANGUAGES[S.RUNTIMES[node.runtime].language].blast]
    inputs[row + SLOT.buggy] = buggy(game, node) ? 1 : 0
    inputs[row + SLOT.databasesInGroup] = data ? databasesOfGroup(game, group).length : 0
    inputs[row + SLOT.syncStalled] = syncStalled(game, group) ? 1 : 0
    inputs[row + SLOT.primary] =
      node.type === 'replica' && primaryOf(game, node) !== undefined ? 1 : 0
    inputs[row + SLOT.poisoned] = poisoned.has(node.id) ? 1 : 0
    inputs[row + SLOT.ramped] = rampedOf(game, node) ? 1 : 0
    const cluster = clusterOf(game, node)
    inputs[row + SLOT.cluster] = cluster === undefined ? -1 : (design.at.get(cluster) ?? -1)
    inputs[row + SLOT.staleUntil] = node.staleUntil
    inputs[row + SLOT.cacheKey] = indexIn(S.CACHE_KEYS, node.cacheKey)
    inputs[row + SLOT.presence] = node.presence ? 1 : 0
    inputs[row + SLOT.backoff] = node.backoff ? 1 : 0
    inputs[row + SLOT.clustering] = node.clustering ? 1 : 0
    inputs[row + SLOT.warming] = node.life._tag === 'Warming' ? 1 : 0
    inputs[row + SLOT.partitions] = node.partitions
    inputs[row + SLOT.acks] = indexIn(S.LOG_ACKS, node.acks)
    inputs[row + SLOT.retain] = node.retain
    inputs[row + SLOT.keyed] = node.keyed ? 1 : 0
    inputs[row + SLOT.authEdge] = node.authEdge ? 1 : 0
    inputs[row + SLOT.merge] = node.merge ? 1 : 0
    inputs[row + SLOT.shut] = node.service._tag === 'Shut' ? 1 : 0
    inputs[row + SLOT.sampleRate] = node.sampleRate
    inputs[row + SLOT.burn] = burnOf(game, node)
    inputs[row + SLOT.retrieval] =
      node.type === 'storage' ? S.STORAGE_CLASSES[node.storageClass].retrieval : 0
    inputs[row + SLOT.storeGet] = storageRequestBurnOf(node, 1, 0)
    inputs[row + SLOT.storePut] = storageRequestBurnOf(node, 0, 1)
    inputs[row + SLOT.syncWait] = data ? syncWaitMs(game, node) : 0
    inputs[row + SLOT.iopsFactor] =
      game.reshard.node === node.id &&
      game.reshard.phase._tag === 'Copying' &&
      game.time < game.reshard.phase.until
        ? S.RESHARD_IOPS
        : 1
    inputs[row + SLOT.steal] = stealOf(game, node)
    inputs[row + SLOT.shed] = node.shed ? 1 : 0
    inputs[row + SLOT.degrade] = node.degrade ? 1 : 0
    inputs[row + SLOT.indexType] = indexIn(S.VEC_INDEXES, node.indexType)
    inputs[row + SLOT.transactions] = node.transactions ? 1 : 0
    inputs[row + SLOT.downOom] =
      node.life._tag !== 'Running' && causeOf(node.life) === 'oom' ? 1 : 0
    inputs[row + SLOT.cacheEngine] = indexIn(S.CACHE_ENGINES, node.engine)
    inputs[row + SLOT.ttl] = node.ttl
    inputs[row + SLOT.swr] = node.swr ? 1 : 0
    inputs[row + SLOT.earlyExpiry] = node.earlyExpiry ? 1 : 0
    inputs[row + SLOT.coalesce] = node.coalesce ? 1 : 0
    inputs[row + SLOT.cacheStrategy] = indexIn(S.CACHE_STRATEGIES, node.cacheStrategy)
    inputs[row + SLOT.split] = node.split ? 1 : 0
    inputs[row + SLOT.paranoia] = node.paranoia
    inputs[row + SLOT.underAttack] = node.underAttack ? 1 : 0
    if (node.type === 'storage') {
      inputs[row + SLOT.r2] = node.storeVariant === 'r2' ? 1 : 0
      const bands = storageBands(game, node)
      const all = bands.reduce((sum, band) => sum + band.gb, 0)
      const archived = bands.reduce((sum, band) => sum + (band.archived ? band.gb : 0), 0)
      inputs[row + SLOT.archived] =
        all > 0 ? archived / all : S.STORAGE_CLASSES[node.storageClass].archived ? 1 : 0
    }
    if (node.type === 'search') {
      inputs[row + SLOT.searchVariant] = positionOf(S.SEARCH_VARIANTS, node.searchVariant)
      inputs[row + SLOT.searchShards] = node.searchShards
      inputs[row + SLOT.heap] = positionOf(S.SEARCH_HEAPS, node.heap)
      inputs[row + SLOT.searchReplicas] = node.searchReplicas
      inputs[row + SLOT.refresh] = node.refresh
    }
    inputs[row + SLOT.secondProvider] = node.provider === 'second' ? 1 : 0
    if (node.type === 'gpu') {
      inputs[row + SLOT.gpu] = positionOf(S.GPU_TYPES, node.gpu)
      inputs[row + SLOT.gpuModel] = positionOf(S.GPU_MODELS, node.gpuModel)
      inputs[row + SLOT.precision] = positionOf(S.GPU_PRECISIONS, node.precision)
      inputs[row + SLOT.batch] = node.batch
    }
    inputs[row + SLOT.quorumN] = node.n
    inputs[row + SLOT.quorumR] = node.r
    inputs[row + SLOT.quorumW] = node.w
    inputs[row + SLOT.lost] = node.lost
    inputs[row + SLOT.spread] = node.spread ? 1 : 0
  })

  routes.forEach((entry, index) => {
    const slot = entry.source ? (design.at.get(entry.source.id) ?? -1) : -1
    if (slot >= 0) inputs[intakeAt + slot] = (inputs[intakeAt + slot] ?? 0) + entry.share
    const row = routesAt + index * ROUTE_FIELDS
    inputs[row] = positionOf(S.REGIONS, entry.region)
    inputs[row + 1] = slot
    inputs[row + 2] = entry.share
    inputs[row + 3] = entry.extraMs
  })
  S.REQUEST_KINDS.forEach((kind, index) => {
    inputs[demandAt + index] = rates[kind] ?? 0
    inputs[mixAt + index] = mix[kind] ?? 0
    inputs[valueAt + index] = valueFactor(game, kind)
    inputs[payloadAt + index] = payloadFactor(game, kind)
    inputs[kindServiceAt + index] = game.services.indexOf(serviceOfKind(game, kind))
  })
  S.BACKEND_KINDS.forEach((kind, index) => {
    inputs[queryAt + index] = queryFactor(game, kind)
  })
  return solver.exports.solve_run(
    solver.handle,
    ...slice(at, 0, demandAt),
    ...slice(at, demandAt, intakeAt),
    ...slice(at, intakeAt, routesAt),
    ...slice(at, routesAt, mixAt),
    ...slice(at, mixAt, valueAt),
    ...slice(at, valueAt, payloadAt),
    ...slice(at, payloadAt, queryAt),
    ...slice(at, queryAt, kindServiceAt),
    ...slice(at, kindServiceAt, length),
    researchAt,
    research.length,
  )
}

let compiled: Graph['edges'] | null = null

const solve = (solver: Solver, game: Game): void => {
  const design = graphOf(game)
  if (compiled === design.edges) {
    const { exports, handle } = solver
    check(exports.design_touch(handle, design.healthChecked ? 1 : 0, design.time), 'design_touch')
  } else {
    compiled = null
    check(setDesign(solver, game, design), 'design_set')
    compiled = design.edges
  }
  check(runSolve(solver, game, design), 'solve_run')
}

const check = (status: number, call: string): void => {
  if (status !== 0) throw new Error(`The solver's ${call} returned status ${status}.`)
}

const chaosTarget = (game: Game): string | null =>
  game.chaos && game.time % S.CHAOS_EVERY < S.CHAOS_SECONDS ? game.weakest : null

let converged = new WeakSet<Game>()

export const solverFlow = (game: Game): Ledger =>
  guarded((current) => {
    converged = new WeakSet()
    solve(current, game)
    converged.add(game)
    return readLedger(current, game)
  })

export const carrySolver = (from: Game, to: Game): void => {
  if (converged.has(from)) converged.add(to)
}

const NO_BOTTLENECK = -1

export const solverBottleneck = (game: Game): string | null => {
  if (!converged.has(game)) solverFlow(game)
  return guarded(({ exports, handle }) => {
    const slot = exports.bottleneck_run(handle)
    if (slot < NO_BOTTLENECK) throw new Error('The Bottleneck search ran before a solve.')
    return game.nodes[slot]?.id ?? null
  })
}
const LIMITS = [
  'none',
  'cpu',
  'workers',
  'network',
  'memory',
  'credits',
  'throughput',
  'disk',
  'connections',
] as const satisfies ReadonlyArray<Limit>
const WORK_UNITS = ['cpu', 'workers', 'network', 'disk'] as const satisfies ReadonlyArray<WorkUnit>
const STATUSES = [
  'idle',
  'ok',
  'warn',
  'danger',
  'down',
] as const satisfies ReadonlyArray<NodeStatus>
const CAUSES = [
  'runtime',
  'collector',
  'opcache',
  'variant',
  'arm',
  'recycle',
  'warmup',
  'framework',
  'jit',
  'hashing',
  'async',
  'compression',
  'local-db',
  'serialization',
  'auth',
  'sampling',
  'neighbours',
  'swapping',
  'gc',
  'slow-query',
  'disk',
  'eviction',
  'hot-shard',
  'bloat',
  'denormalization',
  'indexes',
  'features',
  'engine',
  'multi-leader',
  'scatter',
  'report',
  'retention',
  'view',
  'busiest-shard',
] as const satisfies ReadonlyArray<CostCause>

type Building<V> = Record<string, V>

const readLedger = (solver: Solver, game: Game): Ledger => {
  const { exports, handle } = solver
  const length = exports.ledger_len(handle)
  const from = room(solver, 'ledger', length * FIGURE)
  exports.ledger_take(handle, from, length)
  const block = new Float64Array(exports.memory.buffer, from, length)
  let at = 0
  const num = (): number => block[at++] as number
  const flag = (): boolean => block[at++] !== 0
  const opt = (): number | null => {
    const present = flag()
    const value = num()
    return present ? value : null
  }
  const pair = <T>(shape: (a: number, b: number) => T): T | null => {
    const present = flag()
    const a = num()
    const b = num()
    return present ? shape(a, b) : null
  }
  const gauge = () => pair((used, total) => ({ used, total }))
  const kind = (): Kind => ALL[num()] as Kind
  const keyed = (): Building<number> => {
    const record: Building<number> = {}
    for (let left = num(); left > 0; left -= 1) {
      const key = kind()
      record[key] = num()
    }
    return record
  }
  const kindList = (): Array<Kind> => {
    const list: Array<Kind> = []
    for (let left = num(); left > 0; left -= 1) list.push(kind())
    return list
  }
  const receipts = (): Building<Receipt> => {
    const record: Building<Receipt> = {}
    for (let left = num(); left > 0; left -= 1) {
      const key = kind()
      const base = num()
      const lines: Array<CostLine> = []
      for (let count = num(); count > 0; count -= 1)
        lines.push({
          cause: CAUSES[num()] as CostCause,
          op: flag() ? 'plus' : 'times',
          value: num(),
        })
      record[key] = { base, lines, total: num() }
    }
    return record
  }
  const nodeId = (slot: number): string | null =>
    slot >= 0 ? (game.nodes[slot]?.id ?? null) : null

  const nodes: Building<NodeLedger> = {}
  const count = num()
  for (let index = 0; index < count; index += 1)
    nodes[game.nodes[index]?.id ?? ''] = {
      inbound: num(),
      traffic: keyed(),
      capacity: num(),
      utilization: num(),
      limit: LIMITS[num()] as Limit,
      latency: num(),
      p99: num(),
      hopByKind: keyed(),
      waitByKind: keyed(),
      workShare: keyed(),
      workUnit: WORK_UNITS[num()] ?? null,
      cost: num(),
      receipts: receipts(),
      repeated: num(),
      origins: keyed(),
      dropped: num(),
      refused: num(),
      stranded: num(),
      strandedKinds: kindList(),
      connections: pair((used, max) => ({ used, max })),
      hitRatio: opt(),
      evictions: opt(),
      age: opt(),
      lagMs: opt(),
      disk: flag(),
      out: keyed(),
      resources: {
        cpuCores: gauge(),
        ramGb: gauge(),
        slots: gauge(),
        networkKbps: gauge(),
        creditsCoreSeconds: pair((balance, rate) => ({ balance, rate })),
      },
      throttled: flag(),
      swapping: flag(),
      status: STATUSES[num()] as NodeStatus,
    }
  for (const node of game.nodes) {
    const own = nodes[node.id]
    if (node.type === 'cache' && own)
      nodes[node.id] = {
        ...own,
        resources: { ...own.resources, ramGb: { used: hotDataGb(game), total: flatScale(node) } },
      }
  }
  const links = game.links.map((link) => ({
    ...link,
    rate: num(),
    traffic: keyed(),
    kind: kind(),
    failing: flag(),
    failure: num(),
    timeout: num(),
    mean: num(),
    p99: num(),
  }))
  const services = game.services.map((service) => service.id)
  const serviceKeyed = (): Building<number> => {
    const record: Building<number> = {}
    for (let left = num(); left > 0; left -= 1) {
      const id = services[num()] ?? ''
      record[id] = num()
    }
    return record
  }
  const serviceRows = (): Building<ServiceLedger> => {
    const record: Building<ServiceLedger> = {}
    for (let index = 0, rows = num(); index < rows; index += 1) {
      const served = kindList() as Array<RequestKind>
      const rate = num()
      const done = num()
      const satisfied = num()
      const spent = num()
      record[services[index] ?? ''] = {
        kinds: served,
        rate,
        served: done,
        failed: rate - done,
        apdex: rate > 0 ? satisfied / rate : 1,
        mean: done > 0 ? spent / done : 0,
        p99: num(),
      }
    }
    return record
  }
  const named = <K extends string>(names: ReadonlyArray<K>): Record<K, number> => {
    const record: Building<number> = {}
    for (const name of names) record[name] = num()
    return record as Record<K, number>
  }
  const causes = () => named(ERROR_CAUSES)
  const regionApdex = (): Building<number> => {
    const record: Building<number> = {}
    for (let left = num(); left > 0; left -= 1) {
      const region = S.REGIONS[num()] ?? ''
      record[region] = num()
    }
    return record
  }
  const regionRows = (): Ledger['regionKinds'] => {
    const record: Building<Building<unknown>> = {}
    for (let left = num(); left > 0; left -= 1) {
      const rows: Building<unknown> = {}
      record[S.REGIONS[num()] ?? ''] = rows
      for (let rowCount = num(); rowCount > 0; rowCount -= 1)
        rows[kind()] = {
          rate: num(),
          success: num(),
          apdex: num(),
          near: num(),
          fail: causes(),
          hopMs: num(),
          p99: num(),
        }
    }
    return record as Ledger['regionKinds']
  }
  const kinds: Building<unknown> = {}
  for (let left = num(); left > 0; left -= 1)
    kinds[kind()] = {
      rate: num(),
      success: num(),
      apdex: num(),
      completion: opt(),
      mean: num(),
      p50: num(),
      p95: num(),
      p99: num(),
    }
  const demand = num()
  const served = num()
  const errors = causes()
  const errorShare = num()
  const latency = num()
  const p50 = num()
  const p95 = num()
  const p99 = num()
  const apdex = num()
  const regions = regionApdex()
  const ledger = {
    nodes,
    links,
    kinds: kinds as Ledger['kinds'],
    demand,
    served,
    errors,
    errorShare,
    latency,
    p50,
    p95,
    p99,
    apdex,
    regions,
    deviceLatency: Object.fromEntries(
      S.DEVICES.map((device) => [device, latency + S.DEVICE_INFO[device].rttMs]),
    ) as Ledger['deviceLatency'],
    regionKinds: regionRows(),
    revenue: num(),
    subscriptions: num(),
    insight: named(S.INSIGHT_POOLS),
    breadth: keyed(),
    breadthRegions: keyed(),
    burn: num(),
    fines: num(),
    salaries: num(),
    goToMarket: 0,
    egress: num(),
    fees: num(),
    burnLines: {
      compute: num(),
      data: num(),
      storage: num(),
      egress: num(),
      thirdParty: num(),
      requests: num(),
      observability: num(),
      salaries: num(),
      goToMarket: 0,
    },
    revenueByKind: keyed(),
    finesByKind: keyed(),
    costPerKind: keyed(),
    costPerService: serviceKeyed(),
    services: serviceRows(),
    market: marketOf(game),
    velocity: num(),
    failing: kindList() as Array<RequestKind>,
    forecastPeak: forecastPeakOf(game, demand),
    bottleneck: nodeId(num()),
    bottleneckByKind: {} as Building<string | null>,
  }
  for (let left = num(); left > 0; left -= 1) {
    const key = kind()
    ledger.bottleneckByKind[key] = nodeId(num())
  }
  if (at !== block.length)
    throw new Error(`The Ledger stream ran ${at} of ${block.length} figures.`)
  // Sales, marketing, and admin follow revenue, not the Design, so the solver never sees them.
  const goToMarket = ledger.revenue * goToMarketShareOf(game)
  ledger.goToMarket = goToMarket
  ledger.burnLines.goToMarket = goToMarket
  ledger.burn += goToMarket
  return ledger as Ledger
}
