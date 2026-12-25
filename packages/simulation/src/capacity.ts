export const LIMITS = [
  'none',
  'cpu',
  'workers',
  'network',
  'memory',
  'credits',
  'throughput',
  'disk',
  'connections',
] as const

export type Limit = (typeof LIMITS)[number]

export type Gauge = Readonly<{ used: number; total: number }>

export type Resources = Readonly<{
  cpuCores: Gauge | null
  ramGb: Gauge | null
  slots: Gauge | null
  networkKbps: Gauge | null
  creditsCoreSeconds: Readonly<{ balance: number; rate: number }> | null
}>

export const CAUSES = [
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
] as const

export type CostCause = (typeof CAUSES)[number]

export const WORK_UNITS = ['cpu', 'workers', 'network', 'disk'] as const

export type WorkUnit = (typeof WORK_UNITS)[number]

export type CostLine = Readonly<{ cause: CostCause; op: 'times' | 'plus'; value: number }>

export type Receipt = Readonly<{ base: number; lines: ReadonlyArray<CostLine>; total: number }>
