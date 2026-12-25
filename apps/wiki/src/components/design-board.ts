import { HOME_REGION } from '@quorum/simulation/catalog'
import { nodeOrdinals } from '@quorum/simulation/labels'
import { solveFlow } from '@quorum/simulation/solve'
import type { BoardState } from '@quorum/ui/board/board'
import { mountStillBoard } from './still-board.ts'
import { DESIGNS } from '../patterns/designs/index.ts'

export const drawDesign = (id: string, host: HTMLElement): (() => void) => {
  const design = DESIGNS[id]
  if (!design) return () => {}
  const key = `design-${id}`
  const game = design.game
  const state: BoardState = {
    locale: 'en',
    translate: (text) => text,
    game,
    ledger: solveFlow(game),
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
    animate: true,
    inset: { top: 16, bottom: 16, left: 0 },
    pad: 16,
    minScale: 0.4,
  }
  return mountStillBoard(key, host, state)
}
