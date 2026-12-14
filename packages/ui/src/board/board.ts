import { type SeatActivity } from '@quorum/simulation/room'
import { BoardController } from './controller.ts'
import { type SeatCursor } from './cursors.ts'
import { Rectangle } from 'pixi.js'
import { palette, resetPalette } from './palette.ts'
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

/** Draws the `frame` region of a started board, in world units, to a 2D canvas at `resolution`
    pixels per unit, with every card settled and shown at the detail of `zoom`, through a CSS `filter`. */
export const snapshotBoard = (
  key: string,
  frame: Readonly<{ x: number; y: number; width: number; height: number }>,
  { zoom, resolution, filter }: Readonly<{ zoom: number; resolution: number; filter: string }>,
): HTMLCanvasElement | null => {
  const controller = controllers.get(key)
  if (!controller?.started || controller.destroyed) return null
  const { host, world } = controller
  const { width, height } = host.style
  /* A frame culls what lies outside its host, so the host spans the whole
     region while the frame is laid out, and returns before it is observed. */
  host.style.width = `${frame.width * zoom}px`
  host.style.height = `${frame.height * zoom}px`
  world.scale.set(zoom)
  world.position.set(-frame.x * zoom, -frame.y * zoom)
  controller.animate(10)
  host.style.width = width
  host.style.height = height
  /* The extract takes `frame` and `resolution` in the world's own units. */
  world.scale.set(1)
  world.position.set(0, 0)
  const drawn = controller.app.renderer.extract.canvas({
    target: world,
    frame: new Rectangle(frame.x, frame.y, frame.width, frame.height),
    resolution,
    clearColor: palette().canvas,
  })
  /* Under WebGPU the drawn canvas lives only as long as the board, so the
     picture is copied out now, through `filter`. */
  const picture = document.createElement('canvas')
  picture.width = drawn.width
  picture.height = drawn.height
  const context = picture.getContext('2d')
  if (context === null || !(drawn instanceof HTMLCanvasElement)) return null
  context.filter = filter
  context.drawImage(drawn, 0, 0)
  return picture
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
  let controller: BoardController
  /* A board that lost its GPU starts over in a new one, where the player left the camera. */
  const open = (camera: Readonly<{ x: number; y: number; scale: number }> | null): void => {
    const opened = new BoardController(host, events, () => {
      const { position, scale } = opened.world
      const camera = { x: position.x, y: position.y, scale: scale.x }
      opened.destroy()
      open(camera)
    })
    controller = opened
    controllers.set(key, opened)
    opened
      .start(desired.get(key))
      .then(() => {
        if (camera === null) opened.fit()
        else {
          opened.world.scale.set(camera.scale)
          opened.world.position.set(camera.x, camera.y)
          opened.paint()
        }
        events.onReady?.()
      })
      .catch((error: unknown) => {
        console.error(`Quorum: the "${key}" board failed to start`, error)
        events.onUnavailable?.('start')
        events.onStartFailed?.(error)
      })
  }
  open(null)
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
