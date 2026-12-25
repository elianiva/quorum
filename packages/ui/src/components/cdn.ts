import { percent } from '../game/format.ts'
import { type ComponentView } from './shared.ts'

export const cdn: ComponentView = {
  rows: ({ own, inbound, out }) => {
    return [
      inbound,
      {
        glyph: 'hits',
        name: 'Hit ratio',
        value: percent(own.hitRatio ?? 0),
        bar: own.hitRatio ?? 0,
      },
      out,
    ]
  },
}
