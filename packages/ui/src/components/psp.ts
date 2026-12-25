import { money } from '../game/format.ts'
import { type ComponentView } from './shared.ts'

export const psp: ComponentView = {
  rows: ({ inbound, ledger, latency }) => {
    return [
      { ...inbound, name: 'Checkouts' },
      latency,
      { glyph: 'cost', name: 'Fees', value: `${money(ledger.fees)}/s` },
    ]
  },
}
