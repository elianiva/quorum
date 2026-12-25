import { type ComponentView } from './shared.ts'

export const doc: ComponentView = {
  rows: ({ node, inbound, capacity, latency }) => {
    return [
      inbound,
      capacity,
      {
        glyph: 'policy',
        name: 'Access',
        value: node.transactions ? 'Multi-document' : 'One document',
        tone: node.transactions ? 'plain' : 'warn',
      },
      latency,
    ]
  },
}
