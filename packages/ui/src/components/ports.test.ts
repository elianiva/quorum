import { expect, test } from 'vitest'
import { COMPONENT_IDS, COMPONENTS } from '@quorum/simulation/catalog'
import { LAYOUTS, placementRows } from '../board/layouts.ts'

test('every card shows only the ports its Component can use', () => {
  for (const id of COMPONENT_IDS) {
    const def = COMPONENTS[id]
    const layout = LAYOUTS[id]
    const rows = layout.rows - placementRows(id)
    const takes = def.accepts.length > 0 || def.tap || def.mirror || def.control
    const sends = def.sends.length > 0 || id === 'database'
    expect(layout.inRow !== null, `${id} in`).toBe(takes)
    expect(layout.outRow !== null, `${id} out`).toBe(sends)
    if (layout.inRow !== null) expect(layout.inRow).toBeLessThan(rows)
    if (layout.outRow !== null) expect(layout.outRow).toBeLessThan(rows)
  }
})
