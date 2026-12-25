import {
  attachBoard,
  fitBoard,
  setBoard,
  watchBoardTheme,
  type BoardState,
} from '@quorum/ui/board/board'

const NOOP = () => {}
watchBoardTheme()

/** Shows a read-only board in `host`, fits it once laid out, and returns the cleanup. */
export const mountStillBoard = (
  key: string,
  host: HTMLElement,
  state: BoardState,
): (() => void) => {
  setBoard(key, state)
  const detach = attachBoard(key, host, {
    onSlot: NOOP,
    onNodeTap: NOOP,
    onNodeMove: NOOP,
    onFooter: NOOP,
    onLink: NOOP,
    onUnlink: NOOP,
    onPlace: NOOP,
    onEmptyTap: NOOP,
    onNodeToggle: NOOP,
    onBox: NOOP,
  })
  const frame = requestAnimationFrame(() => fitBoard(key))
  const fitTimer = setTimeout(() => fitBoard(key), 400)
  return () => {
    cancelAnimationFrame(frame)
    clearTimeout(fitTimer)
    detach()
  }
}
