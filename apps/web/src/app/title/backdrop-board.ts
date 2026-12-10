import { aimBoard, attachBoard, setBoard, watchBoardTheme } from '@quorum/ui/board/board'
import { CARD_W, heightOf } from '@quorum/ui/board/geometry'
import { reducedMotion } from '@quorum/ui/board/motion'
import { bigBoard } from '@quorum/ui/board/stress'
import { HOME_REGION } from '@quorum/simulation/catalog'
import { nodeOrdinals } from '@quorum/simulation/labels'
import { solveFlow } from '@quorum/simulation/solve'
import { solverReady } from '@quorum/simulation/host/browser'
import type { Locale } from '../../i18n/index.ts'
import { copyIn } from '../../i18n/messages.ts'
import { nameIn } from '../../i18n/refusal.ts'

const KEY = 'title'
const noop = () => undefined

/* Seconds the camera takes from one box of the Design to the next. */
const LEG_S = 16

type Pt = Readonly<{ x: number; y: number }>

/* A point on the closed Catmull-Rom curve through `stops`, at `at` legs
   along it: the camera passes through every stop without a corner. */
const along = (stops: ReadonlyArray<Pt>, at: number): Pt => {
  const n = stops.length
  const leg = Math.floor(at)
  const u = at - leg
  const stop = (offset: number) => stops[(((leg + offset) % n) + n) % n]!
  const [a, b, c, d] = [stop(-1), stop(0), stop(1), stop(2)]
  const curve = (p0: number, p1: number, p2: number, p3: number) =>
    0.5 *
    (2 * p1 +
      (p2 - p0) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u +
      (3 * p1 - p0 - 3 * p2 + p3) * u * u * u)
  return { x: curve(a.x, b.x, c.x, d.x), y: curve(a.y, b.y, c.y, d.y) }
}

/* Runs the big demo board behind the menu and tours its camera through each
   box of the Design, near enough that every card reads as a card, so the
   screen stays full of the system. Returns the function that stops it. */
export const runBackdrop = async (host: HTMLElement, locale: Locale): Promise<() => void> => {
  await solverReady
  watchBoardTheme()
  const game = bigBoard()
  const boundsOf = (nodes: typeof game.nodes) => {
    const left = Math.min(...nodes.map((node) => node.x))
    const top = Math.min(...nodes.map((node) => node.y))
    const right = Math.max(...nodes.map((node) => node.x + CARD_W))
    const bottom = Math.max(...nodes.map((node) => node.y + heightOf(node.type)))
    return { left, top, right, bottom, x: (left + right) / 2, y: (top + bottom) / 2 }
  }
  const all = boundsOf(game.nodes)
  const stops: ReadonlyArray<Pt> =
    game.boxes.length === 0
      ? [all]
      : game.boxes.map((box) => boundsOf(game.nodes.filter((node) => box.nodes.includes(node.id))))
  /* Keeps the view inside the Design, so no frame shows the empty floor
     past its outer cards. A view wider than the Design stays centred. */
  const inside = (at: number, half: number, low: number, high: number, middle: number) =>
    high - low <= 2 * half ? middle : Math.min(high - half, Math.max(low + half, at))
  const still = reducedMotion()
  setBoard(KEY, {
    locale,
    translate: (text) => nameIn(copyIn(locale), text),
    game,
    ledger: { ...solveFlow(game), bottleneck: null },
    selected: null,
    selection: [],
    placing: null,
    stamp: null,
    history: {},
    ordinals: nodeOrdinals(game),
    region: HOME_REGION,
    paused: false,
    speed: 1,
    suspended: false,
    cue: null,
    readOnly: true,
    animate: !still,
  })
  const detach = attachBoard(KEY, host, {
    onNodeTap: noop,
    onSlot: noop,
    onNodeMove: noop,
    onFooter: noop,
    onLink: noop,
    onUnlink: noop,
    onPlace: noop,
    onEmptyTap: noop,
    onNodeToggle: noop,
    onBox: noop,
    onUnavailable: () => host.setAttribute('data-unavailable', ''),
  })
  const start = performance.now()
  let frame = 0
  let size = ''
  const aim = (now: number) => {
    frame = requestAnimationFrame(aim)
    const { clientWidth: w, clientHeight: h } = host
    if (still && size === `${w}x${h}`) return
    size = `${w}x${h}`
    const t = still ? 0 : (now - start) / 1000
    const at = along(stops, t / LEG_S)
    /* About 1,400 world units from top to bottom: a box and its neighbours. */
    const scale = Math.min(0.75, Math.max(0.45, h / 1400)) * (1 + 0.05 * Math.sin(t / 9))
    aimBoard(
      KEY,
      inside(at.x, w / 2 / scale, all.left, all.right, all.x),
      inside(at.y, h / 2 / scale, all.top, all.bottom, all.y),
      scale,
    )
  }
  frame = requestAnimationFrame(aim)
  return () => {
    cancelAnimationFrame(frame)
    detach()
  }
}
