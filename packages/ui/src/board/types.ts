import { type ComponentId } from '@quorum/simulation/catalog'
import { type SlotKind } from '@quorum/simulation/parts'
import { type Ledger } from '@quorum/simulation/ledger'
import { type Game, type RegionId } from '@quorum/simulation/state'
import { type SeatActivity } from '@quorum/simulation/room'
import { type RestartReason } from './renderer.ts'

export type BoardSound = 'pull' | 'lift' | 'detent' | 'snap' | 'release'

/** A board's start, in order: the WebGL context, the fonts, the card art (these three only
    for the first board on the page), then its own scene. */
export type StartPhase = 'device' | 'fonts' | 'art' | 'scene'

export type BoardStart = Readonly<{
  /** Milliseconds each finished phase took. The page's renderer may have started before the
      board attached, so its phases can add up to more than `ms`. */
  took: Readonly<Partial<Record<StartPhase, number>>>
  /** Milliseconds from attach to ready, or to the watchdog. */
  ms: number
  /** The phase still running when the watchdog fired; null once the board is ready. */
  stuck: StartPhase | null
  /** An earlier board drew through the page's renderer, and reported how it started. */
  reused: boolean
  /** Why the board started over, or null for its first start. */
  restart: RestartReason | null
}>

export type BoardEvents = Readonly<{
  onNodeTap: (nodeId: string) => void
  onSlot: (nodeId: string, slot: SlotKind) => void
  onNodeMove: (nodeId: string, x: number, y: number) => void
  onFooter: (nodeId: string) => void
  onLink: (from: string, to: string) => void
  onUnlink: (from: string, to: string) => void
  onPlace: (x: number, y: number) => void
  onEmptyTap: () => void
  onNodeToggle: (nodeId: string) => void
  onBox: (ids: ReadonlyArray<string>, mode: 'replace' | 'add' | 'subtract') => void
  onCursor?: (
    at: Readonly<{
      x: number
      y: number
      region: RegionId
      activity: SeatActivity | null
    }>,
  ) => void
  onCursorGone?: () => void
  onReady?: () => void
  onUnavailable?: (reason: 'webgl' | 'start') => void
  onStartFailed?: (error: unknown) => void
  /** Each start once ready, and a start still not ready after the watchdog's wait. */
  onStart?: (start: BoardStart) => void
  onSound?: (sound: BoardSound, pitch?: number, spatial?: boolean) => void
}>

export type Stamp = ReadonlyArray<
  Readonly<{ type: ComponentId; dx: number; dy: number; ghost: boolean }>
>

export type BoardState = Readonly<{
  locale: string
  translate: (text: string) => string
  translateActivity?: (activity: SeatActivity) => string
  game: Game
  ledger: Ledger
  selected: string | null
  selection: ReadonlyArray<string>
  placing: ComponentId | null
  stamp: Stamp | null
  history: Readonly<Record<string, ReadonlyArray<number>>>
  ordinals: Readonly<Record<string, number>>
  region: RegionId
  paused: boolean
  speed: number
  suspended: boolean
  cue: string | null
  /** Why dropping a Link on a Node would be refused, or null when it is legal. */
  linkCheck?: (from: string, to: string) => string | null
  readOnly?: boolean
  animate?: boolean
  inset?: Readonly<{ top: number; bottom: number; left: number }>
  pad?: number
  minScale?: number
}>
