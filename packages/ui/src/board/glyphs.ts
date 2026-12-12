import { type IconNode } from 'lucide'
import { Rectangle, Sprite, Texture } from 'pixi.js'
import { STACK_LOGOS, type StackLogoId } from '../game/icons.ts'

const GLYPH_PX = 96

/* Every icon a card shows shares one canvas page, so a board of cards draws its icons
   from one texture. The board fills the page when it starts; an icon it did not know
   then takes the next free cell. */
const CELL = GLYPH_PX + 8
const COLUMNS = 12
type Page = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  sheet: Texture
  used: number
}
let page: Page | null = null
let deferred = false

const openPage = (): Page | null => {
  if (page) return page
  const canvas = document.createElement('canvas')
  canvas.width = CELL * COLUMNS
  canvas.height = CELL * COLUMNS
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  page = { canvas, ctx, sheet: Texture.from(canvas), used: 0 }
  return page
}

const cell = (draw: (ctx: CanvasRenderingContext2D) => void): Texture => {
  const open = openPage()
  if (!open || open.used >= COLUMNS * COLUMNS) {
    const canvas = document.createElement('canvas')
    canvas.width = GLYPH_PX
    canvas.height = GLYPH_PX
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(GLYPH_PX / 24, GLYPH_PX / 24)
      draw(ctx)
    }
    return Texture.from(canvas)
  }
  const x = (open.used % COLUMNS) * CELL + 4
  const y = Math.floor(open.used / COLUMNS) * CELL + 4
  open.used += 1
  open.ctx.setTransform(GLYPH_PX / 24, 0, 0, GLYPH_PX / 24, x, y)
  draw(open.ctx)
  if (!deferred) open.sheet.source.update()
  return new Texture({ source: open.sheet.source, frame: new Rectangle(x, y, GLYPH_PX, GLYPH_PX) })
}

const glyphs = new Map<IconNode, Texture>()

const strokeIcon = (node: IconNode) => (ctx: CanvasRenderingContext2D) => {
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const num = (value: unknown) => Number(value ?? 0)
  for (const [tag, attrs] of node) {
    const a = attrs as Record<string, unknown>
    ctx.beginPath()
    switch (tag) {
      case 'path':
        ctx.stroke(new Path2D(String(a['d'])))
        continue
      case 'circle':
        ctx.arc(num(a['cx']), num(a['cy']), num(a['r']), 0, Math.PI * 2)
        break
      case 'ellipse':
        ctx.ellipse(num(a['cx']), num(a['cy']), num(a['rx']), num(a['ry']), 0, 0, Math.PI * 2)
        break
      case 'rect':
        ctx.roundRect(num(a['x']), num(a['y']), num(a['width']), num(a['height']), num(a['rx']))
        break
      case 'line':
        ctx.moveTo(num(a['x1']), num(a['y1']))
        ctx.lineTo(num(a['x2']), num(a['y2']))
        break
      case 'polyline':
      case 'polygon': {
        const points = String(a['points'])
          .trim()
          .split(/[\s,]+/)
          .map(Number)
        for (let index = 0; index + 1 < points.length; index += 2)
          ctx.lineTo(points[index] ?? 0, points[index + 1] ?? 0)
        if (tag === 'polygon') ctx.closePath()
        break
      }
    }
    ctx.stroke()
  }
}

const glyphOf = (node: IconNode): Texture => {
  const cached = glyphs.get(node)
  if (cached) return cached
  const made = cell(strokeIcon(node))
  glyphs.set(node, made)
  return made
}

export const glyph = (size: number): Sprite => {
  const view = new Sprite(Texture.EMPTY)
  view.setSize(size)
  return view
}

export const paint = (view: Sprite, node: IconNode, color: number): void => {
  const size = view.width
  view.texture = glyphOf(node)
  view.setSize(size)
  view.tint = color
}

const logos = new Map<string, Texture>()

const logoOf = (path: string): Texture => {
  const cached = logos.get(path)
  if (cached) return cached
  const made = cell((ctx) => {
    ctx.fillStyle = '#ffffff'
    ctx.fill(new Path2D(path))
  })
  logos.set(path, made)
  return made
}

/** Draws every icon and logo into the shared page at once, with one upload. */
export const bakeGlyphs = (icons: ReadonlyArray<IconNode>, logoPaths: ReadonlyArray<string>) => {
  deferred = true
  for (const icon of icons) glyphOf(icon)
  for (const path of logoPaths) logoOf(path)
  deferred = false
  page?.sheet.source.update()
}

export const paintLogo = (view: Sprite, id: StackLogoId, ink: number): void => {
  const size = view.width
  const logo = STACK_LOGOS[id]
  view.texture = logoOf(logo.path)
  view.setSize(size)
  view.tint = logo.color ? Number.parseInt(logo.color.slice(1), 16) : ink
}
