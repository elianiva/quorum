import { Graphics } from 'pixi.js'
import { type BuildGroup, type ComponentId } from '@quorum/simulation/catalog'
import { type Game, type GameNode } from '@quorum/simulation/state'
import { CARD_W, HEAD, INSET, KEY_H, keyTop, layoutOf, type Pt } from './geometry.ts'
import { footerOf } from './card.ts'
import { type Palette, mix, gradient, radial } from './palette.ts'
import { BADGE_R, BADGE_X, BADGE_Y, badgeShape, inset, outline } from './shapes.ts'

export { BADGE_R, BADGE_X, BADGE_Y }

export const footerRect = (type: ComponentId) => ({
  x: INSET,
  y: keyTop(type),
  w: CARD_W - INSET * 2,
  h: KEY_H,
})

export const TITLE_X = 47

/* The tinted glass window the name sits behind. Its square left end starts at the badge's
   centre, so the glass runs into the badge with no visible end. */
const WINDOW = { x: BADGE_X, y: 6, w: CARD_W - 7 - BADGE_X, h: 24, r: 8 }
export const WINDOW_RIGHT = WINDOW.x + WINDOW.w
/* How far the window sits inside the card's edge, so its corners nest in the card's own. */
const WINDOW_BY = 6.5

const isDark = (colors: Palette): boolean =>
  ((colors.card >> 16) & 255) + ((colors.card >> 8) & 255) + (colors.card & 255) < 384

/* The name is ink mixed from the group colour: dark through light glass, lit through dark glass. */
export const titleInk = (tone: number, colors: Palette): number =>
  isDark(colors) ? mix(tone, 0xffffff, 0.8) : mix(tone, 0x000000, 0.58)

/* A size pip that is not lit yet: the group colour faintly through the glass. */
export const pipOff = (tone: number, colors: Palette): number =>
  isDark(colors) ? mix(tone, 0x000000, 0.72) : mix(tone, 0xffffff, 0.62)

/* The badge is a keycap moulded in the group colour and lit from inside, beside a strip of
   glass tinted the same colour. A failed card passes a grey tone, so its light goes out. */
export const medallion = (
  g: Graphics,
  group: BuildGroup,
  tone: number,
  colors: Palette,
  lit = true,
): void => {
  const dark = isDark(colors)
  const { x, y, w, h, r } = WINDOW
  inset(g, group, x, y, w, h, WINDOW_BY, true).fill(
    dark
      ? gradient(mix(tone, 0x000000, 0.66), mix(tone, 0x000000, 0.52))
      : gradient(mix(tone, 0xffffff, 0.66), mix(tone, 0xffffff, 0.78)),
  )
  const by = WINDOW_BY + 1
  outline(g, group, x + 1 - by, y + 1 - by, w - 2 + by * 2, h * 0.46 + by, -by, true, 3, true).fill(
    {
      color: 0xffffff,
      alpha: dark ? 0.05 : 0.35,
    },
  )
  inset(g, group, x, y, w, h, WINDOW_BY, true).stroke({
    color: dark ? 0x000000 : mix(tone, 0x000000, 0.4),
    width: 1,
    alignment: 1,
    alpha: dark ? 0.4 : 0.3,
  })
  if (!dark)
    g.moveTo(x, y + h + 0.5)
      .lineTo(x + w - r, y + h + 0.5)
      .stroke({ color: 0xffffff, width: 1, alpha: 0.9 })

  if (dark && lit)
    badgeShape(g, group, BADGE_X, BADGE_Y, BADGE_R + 3).fill({ color: tone, alpha: 0.18 })
  badgeShape(g, group, BADGE_X, BADGE_Y + 3.5, BADGE_R + 0.5).fill({
    color: colors.shade,
    alpha: 0.25,
  })
  badgeShape(g, group, BADGE_X, BADGE_Y + 2, BADGE_R).fill(
    gradient(mix(tone, 0x000000, 0.22), mix(tone, 0x000000, 0.45)),
  )
  badgeShape(g, group, BADGE_X, BADGE_Y, BADGE_R).fill(
    radial(mix(tone, 0xffffff, 0.45), tone, mix(tone, 0x000000, 0.2)),
  )
  g.ellipse(BADGE_X - 4.5, BADGE_Y - 7.5, 4.2, 2).fill({ color: 0xffffff, alpha: 0.3 })
}

/* A machined groove under the header, the same material above and below. */
export const headerBand = (g: Graphics, colors: Palette): void => {
  g.moveTo(46, 0.5)
    .lineTo(CARD_W - 20, 0.5)
    .stroke({ color: 0xffffff, width: 1, alpha: isDark(colors) ? 0.1 : 0.55 })
  g.moveTo(0, HEAD).lineTo(CARD_W, HEAD).stroke({ color: colors.shade, width: 1, alpha: 0.16 })
  g.moveTo(10, HEAD + 1)
    .lineTo(CARD_W - 10, HEAD + 1)
    .stroke({ color: 0xffffff, width: 1, alpha: isDark(colors) ? 0.1 : 0.6 })
}

export const screw = (
  g: Graphics,
  cx: number,
  cy: number,
  colors: Palette,
  empty = false,
): void => {
  g.circle(cx, cy, 3).fill({ color: colors.shade, alpha: 0.22 })
  if (empty) {
    g.circle(cx, cy, 2.2).stroke({ color: colors.shade, width: 0.8, alpha: 0.28 })
    return
  }
  const steel = mix(colors.muted, colors.card, 0.45)
  g.circle(cx, cy, 2.4).fill(gradient(mix(steel, 0xffffff, 0.35), mix(steel, 0x000000, 0.38)))
  g.circle(cx, cy, 2.4).stroke({
    color: mix(colors.shade, 0x000000, 0.25),
    width: 0.7,
    alignment: 1,
  })
  g.moveTo(cx - 1.4, cy + 0.8)
    .lineTo(cx + 1.4, cy - 0.8)
    .stroke({ color: mix(colors.shade, 0x000000, 0.4), width: 0.9 })
}

export const recess = (
  g: Graphics,
  group: BuildGroup,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: Palette,
  fill = colors.well,
): void => {
  inset(g, group, x, y + 1, w, h, INSET).fill({
    color: mix(colors.card, 0xffffff, 0.25),
    alpha: 0.7,
  })
  inset(g, group, x, y, w, h, INSET).fill(gradient(mix(fill, colors.shade, 0.08), fill))
  inset(g, group, x, y, w, h, INSET).stroke({
    color: colors.shade,
    width: 1,
    alignment: 1,
    alpha: 0.14,
  })
  g.moveTo(x + 10, y + 1.5)
    .lineTo(x + w - 10, y + 1.5)
    .stroke({ color: colors.shade, width: 1, alpha: 0.08 })
}

export const pipsWidth = (total: number): number => total * (total > 5 ? 5.5 : 7) - 2

export const pips = (
  g: Graphics,
  x: number,
  y: number,
  filled: number,
  total: number,
  on: number,
  off: number,
): void => {
  const w = total > 5 ? 3.5 : 5
  const step = w + 2
  for (let index = 0; index < total; index += 1) {
    const at = x + index * step
    g.poly([at + 2, y, at + w + 2, y, at + w, y + 9, at, y + 9]).fill(index < filled ? on : off)
  }
}

export const inFooter = (node: GameNode, point: Pt): boolean => {
  if (!layoutOf(node.type).footer) return false
  const rect = footerRect(node.type)
  const x = point.x - node.x
  const y = point.y - node.y
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h
}

export const holds = (game: Game, node: GameNode): boolean => {
  const footer = footerOf(game, node)
  return !!footer && footer.enabled && (footer.glyph === 'resize' || footer.glyph === 'more')
}
