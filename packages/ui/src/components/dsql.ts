import { type ComponentView } from './shared.ts'

export const dsql: ComponentView = {
  rows: ({ inbound, capacity, latency }) => {
    return [inbound, capacity, latency]
  },
}
