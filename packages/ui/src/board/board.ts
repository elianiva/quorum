import { type SeatActivity } from '@quorum/simulation/room'
import { BoardController } from './controller.ts'
import { type SeatCursor } from './cursors.ts'
import { resetPalette } from './palette.ts'
import type { BoardEvents, BoardState } from './types.ts'

export type { BoardEvents, BoardSound, BoardState, Stamp } from './types.ts'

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

/** Points a board's camera at a world point, held at the host's center, for a board that steers itself. */
export const aimBoard = (key: string, x: number, y: number, scale: number): void => {
  const controller = controllers.get(key)
  if (!controller) return
  const { clientWidth: w, clientHeight: h } = controller.host
  controller.world.scale.set(scale)
  controller.world.position.set(w / 2 - x * scale, h / 2 - y * scale)
  controller.paint()
}

export const repaintBoards = (): void => {
  resetPalette()
  for (const controller of controllers.values()) controller.repaint()
}

let watchingTheme = false

export const watchBoardTheme = (): void => {
  if (watchingTheme) return
  watchingTheme = true
  window.addEventListener('quorum:theme', repaintBoards)
}

const hasWebgl = (): boolean => {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export const attachBoard = (key: string, host: HTMLElement, events: BoardEvents): (() => void) => {
  if (!hasWebgl()) {
    events.onUnavailable?.('webgl')
    return () => undefined
  }
  const controller = new BoardController(host, events)
  controllers.set(key, controller)
  controller
    .start(desired.get(key))
    .then(() => {
      controller.fit()
      events.onReady?.()
    })
    .catch((error: unknown) => {
      console.error(`Quorum: the "${key}" board failed to start`, error)
      events.onUnavailable?.('start')
      events.onStartFailed?.(error)
    })
  return () => {
    controller.destroy()
    if (controllers.get(key) === controller) controllers.delete(key)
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
