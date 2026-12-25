import { pct, type ComponentView } from './shared.ts'

export const cdn: ComponentView = {
  rows: ({ own, inbound, out }) => {
    return [
      inbound,
      { glyph: 'hits', name: 'Hit ratio', value: pct(own.hitRatio ?? 0), bar: own.hitRatio ?? 0 },
      out,
    ]
  },
}
