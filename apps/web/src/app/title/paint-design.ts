import { attachBoard, setBoard, snapshotBoard } from '@quorum/ui/board/board'
import { resetPalette } from '@quorum/ui/board/palette'
import { HOME_REGION } from '@quorum/simulation/catalog'
import { nodeOrdinals } from '@quorum/simulation/labels'
import { solveFlow } from '@quorum/simulation/solve'
import { solverReady } from '@quorum/simulation/host/browser'
import type { Game } from '@quorum/simulation/state'
import type { Locale } from '../../i18n/index.ts'
import { copyIn } from '../../i18n/messages.ts'
import { nameIn } from '../../i18n/refusal.ts'

const KEY = 'title'
const noop = () => undefined

/* The least zoom that still draws every row of a card and the belt chevrons. */
const DETAIL_ZOOM = 0.5
/* The out-of-focus look, drawn into the picture once instead of every frame. */
const SOFTEN = 'blur(1.5px) saturate(0.85)'

/* Draws the `frame` of the Design once with Pixi in a hidden host, softened,
   at `resolution` pixels per world unit, and lets the board go. It draws through
   the page's renderer, which stays up for the board the player opens next, and
   never takes the canvas from a board on screen. */
export const paintDesign = async (
  game: Game,
  frame: Readonly<{ x: number; y: number; width: number; height: number }>,
  resolution: number,
  locale: Locale,
): Promise<HTMLCanvasElement | null> => {
  await solverReady
  resetPalette()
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
    paused: true,
    speed: 1,
    suspended: false,
    cue: null,
    readOnly: true,
    animate: false,
  })
  const host = document.createElement('div')
  Object.assign(host.style, {
    position: 'fixed',
    left: '0',
    top: '0',
    width: '64px',
    height: '64px',
    visibility: 'hidden',
    pointerEvents: 'none',
  })
  document.body.append(host)
  let detach: () => void = noop
  const ready = await new Promise<boolean>((resolve) => {
    detach = attachBoard(
      KEY,
      host,
      {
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
        onReady: () => resolve(true),
        onUnavailable: () => resolve(false),
      },
      { offscreen: true },
    )
  })
  const picture = ready
    ? snapshotBoard(KEY, frame, { zoom: DETAIL_ZOOM, resolution, filter: SOFTEN })
    : null
  detach()
  host.remove()
  return picture
}
