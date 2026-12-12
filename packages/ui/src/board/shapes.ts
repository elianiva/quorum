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

/* The group badge hangs over the card's top-left corner. */
export const BADGE_X = 17
export const BADGE_Y = 15
export const BADGE_R = 19
/* How far the card's edge stands off the badge where it wraps around it. */
const GAP = 5
const FILLET = 4

/* Signed distance from a badge's centre-relative point to its edge, for the shapes badgeShape draws. */
const polygon = (px: number, py: number, radius: number, sides: number, corner: number): number => {
  /* roundPoly turns each corner `corner` px along its sides, an arc this wide. */
  const half = ((sides - 2) * Math.PI) / sides / 2
  const arc = Math.min(corner, radius * Math.sin(Math.PI / sides)) * Math.tan(half)
  const reach = radius - arc / Math.sin(half)
  let nearest = Infinity
  let inside = true
  for (let index = 0; index < sides; index += 1) {
    const a = -Math.PI / 2 + (index * Math.PI * 2) / sides
    const b = a + (Math.PI * 2) / sides
    const ax = reach * Math.cos(a)
    const ay = reach * Math.sin(a)
    const ex = reach * Math.cos(b) - ax
    const ey = reach * Math.sin(b) - ay
    const t = Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey)))
    nearest = Math.min(nearest, Math.hypot(px - ax - ex * t, py - ay - ey * t))
    if (ex * (py - ay) - ey * (px - ax) < 0) inside = false
  }
  return (inside ? -nearest : nearest) - arc
}

const box = (px: number, py: number, hw: number, hh: number, round = 0): number => {
  const qx = Math.abs(px) - hw + round
  const qy = Math.abs(py) - hh + round
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - round
}

const badgeDistance = (group: BuildGroup, px: number, py: number): number => {
  const r = BADGE_R
  switch (GROUP_SHAPES[group]) {
    case 'hexagon':
      return polygon(px, py, r * 1.04, 6, r * 0.22)
    case 'diamond':
      return polygon(px, py, r * 1.12, 4, r * 0.24)
    case 'disc':
      return Math.hypot(px, py) - r * 0.95
    /* The chip's square body, grown out to its pin tips and rounded just enough to keep the
       outermost pins inside, so the edge runs smooth past them. */
    case 'chip':
      return box(px, py, r, r, r * 0.45)
  }
}

/* The badge's outline pushed out `by` px, sampled clockwise from straight below its centre to
   straight right of it, the side that faces the card's top-left corner. Marching in from
   outside along each ray finds the outermost crossing. */
const SAMPLES = 96
const contours = new Map<string, ReadonlyArray<readonly [number, number]>>()
const contour = (group: BuildGroup, by: number): ReadonlyArray<readonly [number, number]> => {
  const key = `${group}:${Math.round(by * 4)}`
  const known = contours.get(key)
  if (known) return known
  const points: Array<readonly [number, number]> = []
  for (let index = 0; index <= SAMPLES; index += 1) {
    const angle = Math.PI / 2 + (index / SAMPLES) * Math.PI * 1.5
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    let t = BADGE_R * 2 + by
    for (let step = 0; step < 64; step += 1) {
      const gap = badgeDistance(group, dx * t, dy * t) - by
      if (gap < 0.02) break
      t -= gap
    }
    points.push([dx * t, dy * t])
  }
  contours.set(key, points)
  return points
}

/* A card's outline: its group's corners, except the top-left, which bulges round the badge. */
export const silhouette = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  grow = 0,
): Graphics => trace(g, group, x, y, w, h, grow, false, 0, true)

/* The group's corners alone, for parts set inside the card. */
export const outline = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  grow = 0,
  head = false,
  floor = 0,
  flat = false,
): Graphics => trace(g, group, x, y, w, h, grow, head, floor, false, flat)

const trace = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  grow: number,
  head: boolean,
  floor: number,
  badge: boolean,
  flat = false,
): Graphics => {
  const [tl, tr, br, bl] = CORNERS[group].map((corner, index) =>
    (head && index >= 2) || (flat && (index === 0 || index === 3))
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
  const cx = x + BADGE_X
  const cy = y + BADGE_Y
  const points = badge
    ? contour(group, Math.max(0, GAP + grow)).map(([px, py]) => [cx + px, cy + py] as const)
    : []
  const out = ([px, py]: readonly [number, number]) => px < left || py < top
  const first = points.findIndex(out)
  const last = points.findLastIndex(out)
  const before = points[first - 1]
  const after = points[last + 1]
  const start = points[first]
  const end = points[last]
  if (before && after && start && end) {
    /* Where the badge's outline crosses the left edge and the top edge. */
    const ay = before[1] + ((start[1] - before[1]) * (left - before[0])) / (start[0] - before[0])
    const ax = end[0] + ((after[0] - end[0]) * (top - end[1])) / (after[1] - end[1])
    const far =
      (px: number, py: number) =>
      ([qx, qy]: readonly [number, number]) =>
        Math.hypot(qx - px, qy - py) >= FILLET
    const from = points.findIndex((point, index) => index >= first && far(left, ay)(point))
    const to = points.findLastIndex((point, index) => index <= last && far(ax, top)(point))
    const bend = points[from]
    g.moveTo(ax + FILLET, top)
    turn(tr, right - tr.r, top, right, top, right, top + tr.r)
    turn(br, right, bottom - br.r, right, bottom, right - br.r, bottom)
    turn(bl, left + bl.r, bottom, left, bottom, left, bottom - bl.r)
    g.lineTo(left, ay + FILLET)
    if (bend && from <= to) {
      g.quadraticCurveTo(left, ay, bend[0], bend[1])
      for (const [px, py] of points.slice(from + 1, to + 1)) g.lineTo(px, py)
    }
    g.quadraticCurveTo(ax, top, ax + FILLET, top)
    return g.closePath()
  }
  g.moveTo(left + tl.r, top)
  turn(tr, right - tr.r, top, right, top, right, top + tr.r)
  turn(br, right, bottom - br.r, right, bottom, right - br.r, bottom)
  turn(bl, left + bl.r, bottom, left, bottom, left, bottom - bl.r)
  turn(tl, left, top + tl.r, left, top, left + tl.r, top)
  return g.closePath()
}

/* A part set into a card `by` px from its edge: the card's own corners, tightened by `by`, so
   panels and keys nest inside the card's silhouette. A `flat` part has square left corners. */
export const inset = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  by: number,
  flat = false,
): Graphics => outline(g, group, x - by, y - by, w + by * 2, h + by * 2, -by, false, 3, flat)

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
