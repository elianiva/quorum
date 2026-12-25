import { ms } from '../game/format.ts'
import { DB_ENGINES } from '@quorum/simulation/catalog'
import { engineOf, primaryOf } from '@quorum/simulation/lookups'
import { nodeLabel } from '@quorum/simulation/labels'
import { connectionsRow, type ComponentView } from './shared.ts'

export const replica: ComponentView = {
  rows: ({ game, node, own, inbound, capacity, latency }) => {
    const primary = primaryOf(game, node)
    return [
      inbound,
      capacity,
      {
        glyph: 'stack',
        name: 'Engine',
        value: DB_ENGINES[engineOf(game, node)].name,
        tone: 'muted',
      },
      {
        glyph: 'stack',
        name: 'Copies',
        value: primary ? nodeLabel(game, primary) : 'Link a Database',
        tone: primary ? 'muted' : 'danger',
      },
      connectionsRow(own),
      latency,
      ...(own.lagMs === null ? [] : [{ glyph: 'lag', name: 'Lag', value: ms(own.lagMs) } as const]),
    ]
  },
}
