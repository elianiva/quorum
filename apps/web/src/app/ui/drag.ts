import { Option } from 'effect'
import type { DragModel, DropTarget } from '@/game/drag.ts'

export const dragIsActive = (drag: DragModel): boolean =>
  drag.dragState._tag === 'Dragging' || drag.dragState._tag === 'KeyboardDragging'

export const dragItemId = (drag: DragModel): Option.Option<string> => {
  const state = drag.dragState
  switch (state._tag) {
    case 'Pending':
    case 'Dragging':
    case 'KeyboardDragging':
      return Option.some(state.itemId)
    default:
      return Option.none()
  }
}

export const dragDropTarget = (drag: DragModel): Option.Option<DropTarget> => {
  const state = drag.dragState
  switch (state._tag) {
    case 'Dragging':
      return state.maybeDropTarget
    case 'KeyboardDragging':
      return Option.some({ containerId: state.targetContainerId, index: state.targetIndex })
    default:
      return Option.none()
  }
}

export const dragGhostStyle = (
  drag: DragModel,
): Option.Option<Readonly<Record<string, string>>> => {
  const state = drag.dragState
  return state._tag === 'Dragging'
    ? Option.some({
        position: 'fixed',
        top: '0',
        left: '0',
        transform: `translate3d(${state.current.clientX}px, ${state.current.clientY}px, 0)`,
        'pointer-events': 'none',
        'z-index': '9999',
      })
    : Option.none()
}

export const DRAG_BUTTON_LEFT = 0

export const dropTargetAt = (clientX: number, clientY: number): Option.Option<DropTarget> => {
  const container = document
    .elementsFromPoint(clientX, clientY)
    .find((element) => element.hasAttribute('data-droppable-id'))
  if (container === undefined) return Option.none()
  const containerId = container.getAttribute('data-droppable-id')
  if (!containerId) return Option.none()
  const sortable = [...container.querySelectorAll('[data-sortable-id]')]
  const found = sortable.findIndex((item) => {
    const rect = item.getBoundingClientRect()
    return clientY < rect.top + rect.height / 2
  })
  return Option.some({ containerId, index: found === -1 ? sortable.length : found })
}
