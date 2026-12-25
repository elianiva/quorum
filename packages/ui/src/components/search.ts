import { type ComponentView } from './shared.ts'

export const search: ComponentView = {
  rows: ({ node, inbound, capacity, latency }) => {
    return [
      inbound,
      capacity,
      { glyph: 'policy', name: 'Refresh', value: `${node.refresh} s` },
      latency,
    ]
  },
}
