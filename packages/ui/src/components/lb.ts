import { LB_POLICIES } from '@quorum/simulation/catalog'
import { type ComponentView } from './shared.ts'

export const lb: ComponentView = {
  rows: ({ node, inbound, capacity, out }) => {
    return [
      inbound,
      capacity,
      { glyph: 'policy', name: 'Policy', value: LB_POLICIES[node.policy].label },
      out,
    ]
  },
}
