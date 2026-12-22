import {
  Container,
  Graphics,
  Rectangle,
  RenderTexture,
  Sprite,
  Texture,
  type Renderer,
} from 'pixi.js'
import { COMPONENT_IDS, COMPONENTS, type BuildGroup } from '@quorum/simulation/catalog'
import { type NodeStatus } from '@quorum/simulation/ledger'
import { type SlotKind } from '@quorum/simulation/parts'
import { POOL_ICONS } from '../game/pool-visuals.ts'
import { COMPONENT_ICONS } from '../game/component-icons.ts'
import { STACK_LOGOS } from '../game/icons.ts'
import { FOOT_ICONS, ROW_ICONS, type Footer, type RowTone } from '../components/shared.ts'
import {
  BAY_H,
  CARD_W,
  HEAD,
  INSET,
  KEY_H,
  PORT_R,
  SLOT_H,
  SLOT_W,
  bayTop,
  heightOf,
  layoutOf,
  panelBottom,
  rowTop,
} from './geometry.ts'
import { BADGE_X, BADGE_Y, headerBand, medallion, recess, screw } from './card-parts.ts'
import { type Palette, mix, gradient } from './palette.ts'
import { silhouette } from './shapes.ts'
import { bakeGlyphs } from './glyphs.ts'
import { CHEVRON_DEPTH, CHEVRON_HALF, packetAt } from './marks.ts'
import { type PacketShape } from '../game/packets.ts'

/* Every shape a card is drawn from, baked once into one texture for the page's renderer and
   again only when the palette changes. A card is then a stack of sprites cut from that
   texture, so creating, restyling or drawing one never runs a vector shape. The white
   shapes that boards tint (the load bar, belt chevrons, and packets) do not depend on the
   palette, so they are baked once per GPU context. */
const RESOLUTION = 2
/* Wide enough for eight shells side by side, and under 4096 device pixels. */
const ATLAS_W = 1880
const GAP = 2

export type Piece = Readonly<{ texture: Texture; x: number; y: number }>
const NO_PIECE: Piece = { texture: Texture.EMPTY, x: 0, y: 0 }

export const place = (sprite: Sprite, piece: Piece, x = 0, y = 0): void => {
  sprite.texture = piece.texture
  sprite.position.set(x + piece.x, y + piece.y)
}

/* The card outline masks stretch to any card height: the badge corner and the bottom
   corners stay whole, and the straight sides between them stretch. The selection outline
   reaches 15 px above and left of the card round the badge. */
export const MASK_PAD = 20
const MASK_H = 120
export const MASK_SLICE = { left: 72, top: 72, right: 32, bottom: 32 } as const
export type MaskKind = 'fill' | 'edge' | 'select'

type FootTone = Footer['tone']
const FOOT_TONES: ReadonlyArray<FootTone> = ['accent', 'ok', 'muted', 'danger']
const SLOT_KINDS: ReadonlyArray<SlotKind> = ['cpu', 'ram', 'disk']
const SLOT_TONES: ReadonlyArray<RowTone> = ['plain', 'warn', 'danger']
const MARKS: ReadonlyArray<NodeStatus> = ['ok', 'warn', 'danger', 'down']
const GROUPS: ReadonlyArray<BuildGroup> = ['edge', 'compute', 'data', 'ops']

const shapeKey = (type: (typeof COMPONENT_IDS)[number]): string => {
  const layout = layoutOf(type)
  return `${COMPONENTS[type].group}:${layout.rows}:${layout.slots}:${heightOf(type)}`
}

type Draw = Readonly<{ key: string; draw: (g: Graphics) => void }>

const PACKET_R = 2.4
const PACKET_CELL = 10
const PACKET_SHAPES: ReadonlyArray<PacketShape> = ['circle', 'square', 'triangle', 'diamond']
const CHEVRON_PAD = 1.5

export class CardArt {
  private atlas: RenderTexture | null = null
  private readonly pieces = new Map<string, Piece>()
  private readonly masks = new Map<string, Texture>()
  /* The palette the parts were baked for, as text, so a palette read again with the same
     colours bakes nothing. */
  private bakedFor: string | null = null
  bar: Texture = Texture.EMPTY
  chevron: Readonly<{ texture: Texture; anchorX: number; anchorY: number }> = {
    texture: Texture.EMPTY,
    anchorX: 0,
    anchorY: 0,
  }
  readonly packets = new Map<PacketShape, Texture>()
  private packetSheet: Texture | null = null

  constructor(private readonly renderer: Renderer) {}

  /** Bakes the white shapes boards tint, and the icons cards draw. */
  bakeShared(): void {
    const renderer = this.renderer
    this.releaseShared()
    bakeGlyphs(
      [
        ...Object.values(ROW_ICONS),
        ...Object.values(FOOT_ICONS),
        ...Object.values(COMPONENT_ICONS),
        ...Object.values(POOL_ICONS),
      ],
      Object.values(STACK_LOGOS).map((logo) => logo.path),
    )
    const bar = new Graphics().roundRect(0, 0, 12, 3, 1.5).fill(0xffffff)
    this.bar = renderer.generateTexture({ target: bar, resolution: 4 })
    bar.destroy()
    const pad = CHEVRON_PAD
    const shape = new Graphics()
      .moveTo(pad, pad)
      .lineTo(pad + CHEVRON_DEPTH, pad + CHEVRON_HALF)
      .lineTo(pad, pad + 2 * CHEVRON_HALF)
      .stroke({ color: 0xffffff, width: 1 })
    const w = CHEVRON_DEPTH + 2 * pad
    const h = 2 * CHEVRON_HALF + 2 * pad
    this.chevron = {
      texture: renderer.generateTexture({
        target: shape,
        resolution: 4,
        frame: new Rectangle(0, 0, w, h),
      }),
      anchorX: (pad + CHEVRON_DEPTH) / w,
      anchorY: (pad + CHEVRON_HALF) / h,
    }
    shape.destroy()
    const shapes = new Graphics()
    PACKET_SHAPES.forEach((kind, index) =>
      packetAt(shapes, kind, PACKET_CELL * (index + 0.5), PACKET_CELL / 2, PACKET_R),
    )
    shapes.fill(0xffffff)
    const sheet = renderer.generateTexture({
      target: shapes,
      resolution: 4,
      frame: new Rectangle(0, 0, PACKET_CELL * PACKET_SHAPES.length, PACKET_CELL),
    })
    shapes.destroy()
    this.packetSheet = sheet
    PACKET_SHAPES.forEach((kind, index) =>
      this.packets.set(
        kind,
        new Texture({
          source: sheet.source,
          frame: new Rectangle(PACKET_CELL * index, 0, PACKET_CELL, PACKET_CELL),
        }),
      ),
    )
  }

  /** Bakes every card part for `colors` unless they are already baked for those colours.
      Returns whether it baked. */
  bake(colors: Palette, force = false): boolean {
    const key = JSON.stringify(colors)
    if (!force && key === this.bakedFor) return false
    const renderer = this.renderer
    this.releaseParts()
    this.bakedFor = key
    /* Each part's frame is measured from what it draws, so a part that reaches outside the
       card, as the badge does above and left of it, is never cut off. */
    const draws = partsOf(colors).map((part) => {
      const g = new Graphics()
      part.draw(g)
      const b = g.getLocalBounds()
      const x0 = Math.floor(b.minX) - 1
      const y0 = Math.floor(b.minY) - 1
      const bounds = new Rectangle(x0, y0, Math.ceil(b.maxX) + 1 - x0, Math.ceil(b.maxY) + 1 - y0)
      return { key: part.key, g, bounds }
    })
    const sheet = new Container()
    let x = 0
    let y = 0
    let shelf = 0
    const spots = new Map<string, Rectangle>()
    for (const part of [...draws].sort((a, b) => b.bounds.height - a.bounds.height)) {
      const { width, height } = part.bounds
      if (x + width > ATLAS_W) {
        x = 0
        y += shelf + GAP
        shelf = 0
      }
      part.g.position.set(x - part.bounds.x, y - part.bounds.y)
      sheet.addChild(part.g)
      spots.set(part.key, new Rectangle(x, y, width, height))
      x += width + GAP
      shelf = Math.max(shelf, height)
    }
    const size = { width: ATLAS_W, height: Math.ceil(y + shelf), resolution: RESOLUTION }
    /* Shapes are drawn multisampled, then copied once into a plain texture: a multisampled
       target keeps a buffer four times its size for as long as it lives. */
    const drawn = RenderTexture.create({ ...size, antialias: true })
    renderer.render({ container: sheet, target: drawn, clearColor: [0, 0, 0, 0] })
    sheet.destroy({ children: true })
    const atlas = RenderTexture.create({ ...size, antialias: false })
    renderer.renderTarget.copyToTexture(
      drawn,
      atlas,
      { x: 0, y: 0 },
      { width: atlas.source.pixelWidth, height: atlas.source.pixelHeight },
      { x: 0, y: 0 },
    )
    drawn.destroy(true)
    this.atlas = atlas
    for (const part of draws) {
      const frame = spots.get(part.key)
      if (frame)
        this.pieces.set(part.key, {
          texture: new Texture({ source: atlas.source, frame }),
          x: part.bounds.x,
          y: part.bounds.y,
        })
    }
    for (const group of GROUPS)
      for (const [kind, draw] of MASKS) {
        const g = new Graphics()
        draw(g, group)
        this.masks.set(
          `${group}:${kind}`,
          renderer.generateTexture({
            target: g,
            resolution: RESOLUTION,
            frame: new Rectangle(
              -MASK_PAD,
              -MASK_PAD,
              CARD_W + MASK_PAD * 2,
              MASK_H + MASK_PAD * 2,
            ),
          }),
        )
        g.destroy()
      }
    return true
  }

  shell(type: (typeof COMPONENT_IDS)[number]): Piece {
    return this.pieces.get(`shell:${shapeKey(type)}`) ?? NO_PIECE
  }

  footer(tone: FootTone, sink: number): Piece {
    return this.pieces.get(`foot:${tone}:${sink}`) ?? NO_PIECE
  }

  slot(kind: SlotKind, empty: boolean, tone: RowTone): Piece {
    return (
      this.pieces.get(`slot:${kind}:${empty}:${tone}`) ??
      this.pieces.get(`slot:${kind}:${empty}:plain`) ??
      NO_PIECE
    )
  }

  medal(group: BuildGroup, stopped: boolean): Piece {
    return this.pieces.get(`medal:${group}:${stopped}`) ?? NO_PIECE
  }

  status(status: NodeStatus): Piece | null {
    return this.pieces.get(`status:${status}`) ?? null
  }

  inPort(crossed: boolean): Piece {
    return this.pieces.get(`in:${crossed}`) ?? NO_PIECE
  }

  outPort(group: BuildGroup | 'stranded'): Piece {
    return this.pieces.get(`out:${group}`) ?? NO_PIECE
  }

  /** White parts that cards tint. */
  pip(narrow: boolean): Piece {
    return this.pieces.get(`pip:${narrow}`) ?? NO_PIECE
  }

  get ring(): Piece {
    return this.pieces.get('ring') ?? NO_PIECE
  }

  mask(group: BuildGroup, kind: MaskKind): Texture {
    return this.masks.get(`${group}:${kind}`) ?? Texture.EMPTY
  }

  private releaseParts(): void {
    for (const piece of this.pieces.values()) piece.texture.destroy()
    this.pieces.clear()
    this.atlas?.destroy(true)
    this.atlas = null
    for (const mask of this.masks.values()) mask.destroy(true)
    this.masks.clear()
    this.bakedFor = null
  }

  private releaseShared(): void {
    if (this.bar !== Texture.EMPTY) this.bar.destroy(true)
    this.bar = Texture.EMPTY
    if (this.chevron.texture !== Texture.EMPTY) this.chevron.texture.destroy(true)
    this.chevron = { texture: Texture.EMPTY, anchorX: 0, anchorY: 0 }
    for (const texture of this.packets.values()) texture.destroy()
    this.packets.clear()
    this.packetSheet?.destroy(true)
    this.packetSheet = null
  }
}

const MASKS: ReadonlyArray<readonly [MaskKind, (g: Graphics, group: BuildGroup) => void]> = [
  ['fill', (g, group) => silhouette(g, group, 0, 0, CARD_W, MASK_H).fill(0xffffff)],
  [
    'edge',
    (g, group) =>
      silhouette(g, group, 0, 0, CARD_W, MASK_H).stroke({
        color: 0xffffff,
        width: 1,
        alignment: 1,
      }),
  ],
  [
    'select',
    (g, group) =>
      silhouette(g, group, 0, 0, CARD_W, MASK_H, 4).stroke({ color: 0xffffff, width: 2.5 }),
  ],
]

const partsOf = (colors: Palette): ReadonlyArray<Draw> => {
  const parts: Array<Draw> = []
  const seen = new Set<string>()
  for (const type of COMPONENT_IDS) {
    const key = shapeKey(type)
    if (seen.has(key)) continue
    seen.add(key)
    parts.push({
      key: `shell:${key}`,
      draw: (g) => drawShell(g, type, colors),
    })
  }
  const keyW = CARD_W - INSET * 2
  for (const tone of FOOT_TONES)
    for (const sink of [0, 2])
      parts.push({
        key: `foot:${tone}:${sink}`,
        draw: (g) => drawFooter(g, tone, sink, keyW, colors),
      })
  for (const kind of SLOT_KINDS)
    for (const empty of [false, true])
      for (const tone of SLOT_TONES)
        parts.push({
          key: `slot:${kind}:${empty}:${tone}`,
          draw: (g) => drawSlot(g, kind, empty, tone, colors),
        })
  for (const group of GROUPS)
    for (const stopped of [false, true])
      parts.push({
        key: `medal:${group}:${stopped}`,
        draw: (g) =>
          medallion(g, group, stopped ? colors.muted : colors.groups[group], colors, !stopped),
      })
  for (const status of MARKS)
    parts.push({
      key: `status:${status}`,
      draw: (g) => drawStatus(g, status, colors),
    })
  for (const crossed of [false, true])
    parts.push({
      key: `in:${crossed}`,
      draw: (g) => {
        if (crossed) g.circle(0, 0, PORT_R + 2.5).stroke({ color: colors.warn, width: 2 })
        g.circle(0, 0, PORT_R).fill(colors.card).stroke({ color: colors.edge, width: 1.5 })
        g.circle(0, 0, 2).fill(colors.edge)
      },
    })
  for (const group of [...GROUPS, 'stranded' as const])
    parts.push({
      key: `out:${group}`,
      draw: (g) => {
        g.circle(0, 0, PORT_R).fill(group === 'stranded' ? colors.danger : colors.groups[group])
        g.circle(0, 0, 2).fill(colors.card)
      },
    })
  for (const narrow of [false, true]) {
    const w = narrow ? 3.5 : 5
    parts.push({
      key: `pip:${narrow}`,
      draw: (g) => g.poly([2, 0, w + 2, 0, w, 9, 0, 9]).fill(0xffffff),
    })
  }
  parts.push({
    key: 'ring',
    draw: (g) => g.circle(0, 0, 12).stroke({ color: 0xffffff, width: 1.5 }),
  })
  return parts
}

/* The card body without anything that changes during play: its outline, header, row
   panel and part bay. Status, footer, parts and selection are laid over it. */
const drawShell = (g: Graphics, type: (typeof COMPONENT_IDS)[number], colors: Palette): void => {
  const group = COMPONENTS[type].group
  const layout = layoutOf(type)
  const height = heightOf(type)
  silhouette(g, group, 1, 4, CARD_W - 2, height).fill({ color: colors.shade, alpha: 0.06 })
  silhouette(g, group, 0, 2, CARD_W, height).fill(mix(colors.card, colors.shade, 0.3))
  silhouette(g, group, 0, 0, CARD_W, height).fill(
    gradient(mix(colors.card, 0xffffff, 0.5), mix(colors.card, colors.shade, 0.05)),
  )
  headerBand(g, colors)
  const glint = mix(colors.card, 0xffffff, 0.25)
  silhouette(g, group, 0, 0, CARD_W, height, -1.5).stroke({ color: glint, width: 1, alpha: 0.5 })
  if (layout.rows > 0)
    recess(
      g,
      group,
      INSET,
      HEAD + INSET,
      CARD_W - INSET * 2,
      panelBottom(type) - HEAD - INSET,
      colors,
      mix(colors.card, colors.well, 0.5),
    )
  for (let index = 1; index < layout.rows; index += 1) {
    g.moveTo(14, rowTop(index))
      .lineTo(CARD_W - 14, rowTop(index))
      .stroke({ color: colors.shade, width: 1, alpha: 0.1 })
    g.moveTo(14, rowTop(index) + 1)
      .lineTo(CARD_W - 14, rowTop(index) + 1)
      .stroke({ color: glint, width: 1, alpha: 0.6 })
  }
  if (layout.slots)
    recess(
      g,
      group,
      INSET,
      bayTop(type),
      CARD_W - INSET * 2,
      BAY_H,
      colors,
      mix(colors.card, colors.well, 0.5),
    )
  g.moveTo(10, height - 0.5)
    .lineTo(CARD_W - 10, height - 0.5)
    .stroke({ color: colors.shade, width: 1, alpha: 0.28 })
  silhouette(g, group, 0, 0, CARD_W, height).stroke({
    color: colors.border,
    width: 1,
    alignment: 1,
    alpha: 0.8,
  })
}

const drawFooter = (g: Graphics, tone: FootTone, sink: number, w: number, colors: Palette) => {
  const h = KEY_H
  const fill =
    tone === 'ok'
      ? colors.ok
      : tone === 'danger'
        ? colors.danger
        : tone === 'accent'
          ? colors.accent
          : colors.track
  if (tone === 'muted') {
    g.roundRect(0, 1, w, h, 8).fill(fill)
    g.roundRect(0, 1, w, h, 8).stroke({ color: colors.shade, width: 1, alignment: 1, alpha: 0.06 })
    g.moveTo(8, 1.5)
      .lineTo(w - 8, 1.5)
      .stroke({ color: colors.shade, width: 1, alpha: 0.06 })
    return
  }
  const top = tone === 'accent' ? colors.fillTop : mix(fill, 0xffffff, 0.16)
  const bottom = tone === 'accent' ? colors.fillBottom : mix(fill, 0x000000, 0.08)
  if (!sink) g.roundRect(0, 3, w, h, 8).fill({ color: colors.shade, alpha: 0.12 })
  g.roundRect(0, 2, w, h, 8).fill(mix(bottom, 0x000000, 0.28))
  g.roundRect(0, sink, w, h, 8).fill(gradient(top, bottom))
  g.roundRect(0, sink, w, h, 8).stroke({
    color: mix(bottom, 0x000000, 0.3),
    width: 1,
    alignment: 1,
    alpha: 0.7,
  })
  g.moveTo(8, sink + 1.5)
    .lineTo(w - 8, sink + 1.5)
    .stroke({ color: 0xffffff, width: 1, alpha: 0.28 })
}

export const slotHue = (kind: SlotKind, colors: Palette): number =>
  kind === 'cpu' ? colors.groups.compute : kind === 'ram' ? colors.groups.data : colors.warn

const drawSlot = (
  g: Graphics,
  kind: SlotKind,
  empty: boolean,
  tone: RowTone,
  colors: Palette,
): void => {
  const pinsAt = (SLOT_W - (8 * 4.2 + 2.6)) / 2
  const hue = slotHue(kind, colors)
  const alert = tone === 'danger' ? colors.danger : tone === 'warn' ? colors.warn : null
  const body = mix(hue, colors.muted, 0.35)
  const gold = mix(colors.warn, 0xffffff, 0.35)
  const socket = mix(colors.card, colors.well, 0.7)
  g.roundRect(-2, -2, SLOT_W + 4, SLOT_H + 4, 11).fill(socket)
  g.roundRect(0, 0, SLOT_W, SLOT_H, 9).fill({ color: colors.shade, alpha: 0.12 })
  if (!empty) {
    g.roundRect(0.5, 2.5, SLOT_W - 1, SLOT_H - 1, 8).fill({ color: colors.shade, alpha: 0.26 })
    g.roundRect(0.5, 0.5, SLOT_W - 1, SLOT_H - 1, 8).fill(
      gradient(mix(body, 0xffffff, 0.1), mix(body, 0x000000, 0.5)),
    )
    g.roundRect(0.5, 0.5, SLOT_W - 1, SLOT_H - 1, 8).stroke({
      color: mix(body, 0x000000, 0.5),
      width: 1,
      alignment: 1,
    })
    g.roundRect(3, 3, SLOT_W - 6, SLOT_H - 6, 6).stroke({
      color: mix(hue, 0xffffff, 0.45),
      width: 1,
      alignment: 1,
      alpha: 0.28,
    })
    g.moveTo(6, 2.6)
      .lineTo(SLOT_W - 6, 2.6)
      .stroke({ color: 0xffffff, width: 1, alpha: 0.16 })
    g.roundRect(5, SLOT_H - 11, SLOT_W - 10, 6, 3).fill({ color: 0x000000, alpha: 0.2 })
    for (let pin = 0; pin < 9; pin += 1)
      g.roundRect(pinsAt + pin * 4.2, SLOT_H - 6, 2.6, 3.6, 0.9).fill(gold)
  } else
    for (let pin = 0; pin < 9; pin += 1)
      g.roundRect(pinsAt + pin * 4.2, SLOT_H - 6, 2.6, 3.6, 0.9).fill({
        color: mix(gold, colors.shade, 0.5),
        alpha: 0.7,
      })
  for (const [sx, sy] of [
    [8, 8],
    [SLOT_W - 8, 8],
    [8, SLOT_H - 10],
    [SLOT_W - 8, SLOT_H - 10],
  ] as const)
    screw(g, sx, sy, colors, empty)
  if (empty)
    g.roundRect(3, 3, SLOT_W - 6, SLOT_H - 6, 6).stroke({
      color: colors.border,
      width: 1,
      alignment: 1,
      alpha: 0.8,
    })
  g.roundRect(-2, -2, SLOT_W + 4, SLOT_H + 4, 11).stroke({
    color: alert ?? colors.shade,
    width: alert ? 1.5 : 1,
    alignment: 1,
    alpha: alert ? 1 : 0.1,
  })
}

const drawStatus = (g: Graphics, status: NodeStatus, colors: Palette): void => {
  const sx = BADGE_X + 13
  const sy = BADGE_Y + 12
  const ink = status === 'ok' ? colors.ok : status === 'warn' ? colors.warn : colors.danger
  g.circle(sx, sy, 6).fill(colors.card)
  if (status === 'ok') g.circle(sx, sy, 3.5).fill(ink)
  else if (status === 'warn') g.poly([sx, sy - 4, sx + 4.2, sy + 3.2, sx - 4.2, sy + 3.2]).fill(ink)
  else if (status === 'danger') g.rect(sx - 3.3, sy - 3.3, 6.6, 6.6).fill(ink)
  else
    g.moveTo(sx - 3.5, sy - 3.5)
      .lineTo(sx + 3.5, sy + 3.5)
      .moveTo(sx + 3.5, sy - 3.5)
      .lineTo(sx - 3.5, sy + 3.5)
      .stroke({ color: ink, width: 2.2, cap: 'round' })
}
