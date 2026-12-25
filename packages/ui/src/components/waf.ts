import { type ComponentView } from './shared.ts'

export const waf: ComponentView = {
  rows: ({ node, inbound, capacity, out }) => {
    return [
      inbound,
      capacity,
      {
        glyph: 'blocked',
        name: 'Paranoia',
        value: node.underAttack ? 'under attack' : `level ${node.paranoia}`,
        tone: node.underAttack ? 'warn' : 'plain',
      },
      out,
    ]
  },
}
