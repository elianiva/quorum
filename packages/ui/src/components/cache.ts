import { percent } from '../game/format.ts'
import { type ComponentView } from './shared.ts'

export const cache: ComponentView = {
  rows: ({ own, inbound, capacity, out }) => {
    const memory = own.resources.ramGb
    const hit = own.hitRatio ?? 0
    return [
      inbound,
      capacity,
      {
        glyph: 'hits',
        name: 'Hit / RAM',
        value: memory
          ? `${percent(hit)} · ${memory.used.toFixed(1)}/${memory.total.toFixed(0)} GB`
          : percent(hit),
        bar: hit,
        tone: memory && memory.used > memory.total ? 'warn' : 'plain',
      },
      out,
    ]
  },
}
