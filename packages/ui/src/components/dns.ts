import { type ComponentView } from './shared.ts'

export const dns: ComponentView = {
  rows: ({ inbound, out }) => {
    return [inbound, { glyph: 'policy', name: 'Policy', value: 'round robin' }, out]
  },
}
