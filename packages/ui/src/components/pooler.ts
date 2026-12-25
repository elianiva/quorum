import type { GameNode } from '@quorum/simulation/state'
import { type ComponentView } from './shared.ts'

export const POOLER_MODES: Readonly<Record<GameNode['mode'], string>> = {
  session: 'Session',
  transaction: 'Transaction',
  statement: 'Statement',
}

export const pooler: ComponentView = {
  rows: ({ node, inbound, capacity, latency, out }) => {
    return [
      inbound,
      capacity,
      { glyph: 'policy', name: 'Pooling', value: POOLER_MODES[node.mode] },
      latency,
      out,
    ]
  },
}
