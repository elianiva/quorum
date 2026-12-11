import { Graphics } from 'pixi.js'
import { type BuildGroup } from '@quorum/simulation/catalog'
import { GROUP_SHAPES } from '../game/icons.ts'

type Corner = Readonly<{ cut: boolean; r: number }>
const round = (r: number): Corner => ({ cut: false, r })
const cut = (r: number): Corner => ({ cut: true, r })

const CORNERS: Record<BuildGroup, readonly [Corner, Corner, Corner, Corner]> = {
  edge: [cut(9), cut(9), cut(9), cut(9)],
  compute: [round(10), round(10), round(10), round(10)],
  data: [round(18), round(18), round(18), round(18)],
  ops: [round(16), round(4), round(16), round(4)],
}

export const silhouette = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  grow = 0,
  head = false,
  floor = 0,
): Graphics => {
  const [tl, tr, br, bl] = CORNERS[group].map((corner, index) =>
    head && index >= 2
      ? round(0)
      : { cut: corner.cut, r: Math.max(floor, corner.r + (corner.cut ? grow * 0.41 : grow)) },
  ) as [Corner, Corner, Corner, Corner]
  const left = x - grow
  const top = y - grow
  const right = x + w + grow
  const bottom = y + h + (head ? 0 : grow)
  const turn = (
    corner: Corner,
    bx: number,
    by: number,
    cx: number,
    cy: number,
    ax: number,
    ay: number,
  ) => {
    g.lineTo(bx, by)
    if (corner.cut) g.lineTo(ax, ay)
    else if (corner.r > 0) g.arcTo(cx, cy, ax, ay, corner.r)
  }
  g.moveTo(left + tl.r, top)
  turn(tr, right - tr.r, top, right, top, right, top + tr.r)
  turn(br, right, bottom - br.r, right, bottom, right - br.r, bottom)
  turn(bl, left + bl.r, bottom, left, bottom, left, bottom - bl.r)
  turn(tl, left, top + tl.r, left, top, left + tl.r, top)
  return g.closePath()
}

/* A part set into a card `by` px from its edge: the card's own corners, tightened by `by`, so
   panels and keys nest inside the card's silhouette. */
export const inset = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  by: number,
): Graphics => silhouette(g, group, x - by, y - by, w + by * 2, h + by * 2, -by, false, 3)

/* A part tucked into a card's top-right corner, `by` px from both edges: that corner follows the
   card's own (cut, or rounded concentrically), the others are rounded by `radius`. */
export const tucked = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  by: number,
): Graphics => {
  const r = Math.min(radius, h / 2)
  const corner = CORNERS[group][1]
  const right = x + w
  const bottom = y + h
  g.moveTo(x + r, y)
  if (corner.cut) {
    const k = Math.max(2, corner.r - by * 0.59)
    g.lineTo(right - k, y).lineTo(right, y + k)
  } else {
    const k = Math.min(h / 2, Math.max(r, corner.r - by))
    g.lineTo(right - k, y).arcTo(right, y, right, y + k, k)
  }
  g.lineTo(right, bottom - r).arcTo(right, bottom, right - r, bottom, r)
  g.lineTo(x + r, bottom).arcTo(x, bottom, x, bottom - r, r)
  g.lineTo(x, y + r).arcTo(x, y, x + r, y, r)
  return g.closePath()
}

export const badgeShape = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  r: number,
): Graphics => {
  switch (GROUP_SHAPES[group]) {
    case 'hexagon':
      return g.roundPoly(x, y, r * 1.04, 6, r * 0.22)
    case 'diamond':
      return g.roundPoly(x, y, r * 1.12, 4, r * 0.24)
    case 'chip': {
      const body = r * 0.74
      const pin = r * 0.15
      for (const at of [-0.42, 0, 0.42]) {
        const k = at * r
        g.rect(x - r, y + k - pin / 2, r - body, pin)
        g.rect(x + body, y + k - pin / 2, r - body, pin)
        g.rect(x + k - pin / 2, y - r, pin, r - body)
        g.rect(x + k - pin / 2, y + body, pin, r - body)
      }
      return g.roundRect(x - body, y - body, body * 2, body * 2, r * 0.22)
    }
    case 'disc':
      return g.circle(x, y, r * 0.95)
  }
}

export const badgeGlyph = (group: BuildGroup, r: number): number =>
  Math.round(
    r * (GROUP_SHAPES[group] === 'diamond' ? 0.9 : GROUP_SHAPES[group] === 'chip' ? 0.95 : 1.1),
  )
