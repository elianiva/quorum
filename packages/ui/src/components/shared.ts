import {
  Activity,
  Archive,
  ArrowRightFromLine,
  ArrowRightToLine,
  Banknote,
  Cable,
  Check,
  ChevronsUp,
  Coins,
  Copy,
  Tag,
  Plus,
  Gauge,
  Gem,
  HardDrive,
  Hourglass,
  HandCoins,
  Inbox,
  Layers,
  MapPin,
  ListOrdered,
  LogIn,
  RotateCcw,
  ScanLine,
  ShieldBan,
  Shuffle,
  Smile,
  Target,
  Timer,
  Unplug,
  Users,
  Wallet,
  Wrench,
} from 'lucide'
import type { InsightPool } from '@quorum/simulation/catalog'
import type { Ledger } from '@quorum/simulation/ledger'
import type { Game, GameNode } from '@quorum/simulation/state'
import type { StackLogoId } from '../game/icons.ts'

export type RowTone = 'plain' | 'warn' | 'danger' | 'ok' | 'muted'
export const ROW_ICONS = {
  inbound: ArrowRightToLine,
  load: Gauge,
  latency: Timer,
  out: ArrowRightFromLine,
  stranded: Unplug,
  users: Users,
  apdex: Smile,
  requests: Activity,
  revenue: Banknote,
  drawer: Wallet,
  stripe: Check,
  sampling: ScanLine,
  kept: Archive,
  insight: Gem,
  stack: Layers,
  connections: Cable,
  hits: Target,
  lag: Hourglass,
  policy: Shuffle,
  logins: LogIn,
  cost: Coins,
  depth: ListOrdered,
  stored: HardDrive,
  blocked: ShieldBan,
  copies: Copy,
  version: Tag,
  limit: Gauge,
  placement: MapPin,
} as const

export const FOOT_ICONS = {
  collect: HandCoins,
  auto: Check,
  empty: Inbox,
  replace: RotateCcw,
  max: ChevronsUp,
  resize: ChevronsUp,
  more: Plus,
  parts: Wrench,
} as const

export type Row = Readonly<{
  glyph: keyof typeof ROW_ICONS
  name: string
  value: string
  tone?: RowTone
  bar?: number
  pool?: InsightPool
  logo?: StackLogoId
  valueLogo?: StackLogoId
  trend?: ReadonlyArray<number>
}>
export type Footer = Readonly<{
  glyph: keyof typeof FOOT_ICONS
  text: string
  enabled: boolean
  tone: 'accent' | 'ok' | 'muted' | 'danger'
}>

export const outRate = (ledger: Ledger, id: string): number =>
  ledger.links.reduce((sum, link) => (link.from === id ? sum + link.rate : sum), 0)

export const membersOf = (game: Game, node: GameNode): ReadonlyArray<GameNode> =>
  game.nodes.filter((entry) =>
    game.links.some((link) => link.from === entry.id && link.to === node.id),
  )

export const connectionsRow = (own: Ledger['nodes'][string]): Row => {
  const pool = own.connections
  return {
    glyph: 'connections',
    name: 'Connections',
    value: pool ? `${Math.round(pool.used)} / ${pool.max}` : '—',
    tone:
      pool && pool.used > pool.max
        ? 'danger'
        : pool && pool.used > pool.max * 0.8
          ? 'warn'
          : 'plain',
  }
}

export type Layout = Readonly<{
  rows: number
  inRow: number | null
  outRow: number | null
  footer: boolean
  slots?: boolean
}>

export type RowContext = Readonly<{
  game: Game
  node: GameNode
  ledger: Ledger
  own: Ledger['nodes'][string]
  inbound: Row
  capacity: Row
  latency: Row
  out: Row
}>

export type ComponentView = Readonly<{
  rows: (context: RowContext) => ReadonlyArray<Row>
  footer?: (game: Game, node: GameNode) => Footer | null
  resize?: (price: string) => Pick<Footer, 'glyph' | 'text'>
}>
