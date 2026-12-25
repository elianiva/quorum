import { type SeatActivity } from '@quorum/simulation/room'
import { BoardController } from './controller.ts'
import { type SeatCursor } from './cursors.ts'
import { preparePalette, resetPalette } from './palette.ts'
import { pageRenderer, startedRenderer, type RestartReason } from './renderer.ts'
import type { BoardEvents, BoardStart, BoardState } from './types.ts'

export type { BoardEvents, BoardSound, BoardStart, BoardState, Stamp } from './types.ts'

/* A start still not ready after this long is reported with the phase it is stuck in. */
const WATCHDOG_MS = 5000

export const ZOOM_STEP = 1.2

const desired = new Map<string, BoardState>()
const controllers = new Map<string, BoardController>()

export const setBoard = (key: string, state: BoardState): void => {
  desired.set(key, state)
  controllers.get(key)?.draw(state)
}

export const fitBoard = (key: string): void => controllers.get(key)?.fit()

export const zoomBoard = (key: string, direction: 1 | -1): void =>
  controllers.get(key)?.zoomBy(direction === 1 ? ZOOM_STEP : 1 / ZOOM_STEP)

export const focusBoard = (key: string, nodeId: string): void => controllers.get(key)?.focus(nodeId)

export const repaintBoards = (): void => {
  resetPalette()
  startedRenderer()?.rebake()
  for (const controller of controllers.values()) controller.repaint()
}

let watchingTheme = false

export const watchBoardTheme = (): void => {
  if (watchingTheme) return
  watchingTheme = true
  window.addEventListener('quorum:theme', repaintBoards)
}

let webgl: boolean | undefined

/* Asked once per page. The probe gives its context back at once: a page keeps only about
   16 WebGL contexts, and the browser drops the oldest one, maybe the board's, past that. */
const hasWebgl = (): boolean => {
  if (webgl !== undefined) return webgl
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    webgl = gl !== null
  } catch {
    webgl = false
  }
  return webgl
}

/** Starts the page's renderer before a board asks for it: the GPU takes longest over the card
    art, and the first board would show nothing until it is done. */
export const prepareBoards = (dark: boolean): void => {
  if (startedRenderer() !== null || !hasWebgl()) return
  preparePalette(dark)
  pageRenderer().promise.catch(() => {
    // The first board that mounts starts the renderer again, and reports why it fails.
  })
}

/** Mounts the board `key` in `host`. */
export const attachBoard = (key: string, host: HTMLElement, events: BoardEvents): (() => void) => {
  if (startedRenderer() === null && !hasWebgl()) {
    events.onUnavailable?.('webgl')
    return () => undefined
  }
  let controller: BoardController
  /* A board whose GPU context was lost, or whose fonts came late, starts over in the same
     renderer, where the player left the camera. */
  const open = (
    camera: Readonly<{ x: number; y: number; scale: number }> | null,
    restart: RestartReason | null,
  ): void => {
    const opened = new BoardController(host, events, (reason) => {
      const { position, scale } = opened.world
      const camera = { x: position.x, y: position.y, scale: scale.x }
      opened.destroy()
      open(camera, reason)
    })
    controller = opened
    controllers.set(key, opened)
    const began = performance.now()
    const report = (took: BoardStart['took'], stuck: BoardStart['stuck'], reused: boolean): void =>
      events.onStart?.({
        took,
        ms: performance.now() - began,
        stuck,
        reused,
        restart,
      })
    const page = pageRenderer()
    const reused = page.start.served
    let ready = false
    const watchdog = setTimeout(() => {
      if (ready || opened.destroyed) return
      const waiting = page.start.ready === null
      report({ ...page.start.took }, waiting ? page.start.phase : 'scene', reused)
    }, WATCHDOG_MS)
    opened
      .start(desired.get(key))
      .then(({ scene }) => {
        ready = true
        clearTimeout(watchdog)
        if (opened.destroyed) return
        page.start.served = true
        if (camera === null) opened.fit()
        else {
          opened.world.scale.set(camera.scale)
          opened.world.position.set(camera.x, camera.y)
          opened.paint()
        }
        events.onReady?.()
        report({ ...(reused ? {} : page.start.took), scene }, null, reused)
      })
      .catch((error: unknown) => {
        ready = true
        clearTimeout(watchdog)
        console.error(`Quorum: the "${key}" board failed to start`, error)
        events.onUnavailable?.('start')
        events.onStartFailed?.(error)
      })
  }
  open(null, null)
  return () => {
    controller.destroy()
    if (controllers.get(key) !== controller) return
    controllers.delete(key)
    /* A board mounted again under this key waits for its state, instead of drawing the
       last one for the moment before its owner sends the current state. */
    desired.delete(key)
  }
}

export const moveSeatCursor = (key: string, cursor: SeatCursor): void => {
  controllers.get(key)?.moveSeatCursor(cursor)
}

export const hideSeatCursor = (key: string, seat: string): void => {
  controllers.get(key)?.hideSeatCursor(seat)
}

export const clearSeatCursors = (key: string): void => {
  controllers.get(key)?.clearSeatCursors()
}

export const setSeatActivity = (key: string, activity: SeatActivity | null): void => {
  controllers.get(key)?.setCursorActivity(activity)
}
