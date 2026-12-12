import { Graphics, Rectangle, type Renderer, type Texture } from 'pixi.js'
import { CARD_W } from './geometry.ts'
import { type Palette } from './palette.ts'

/* Card art is a dozen blended layers over the same rectangle, and most cards on a board
   share one look: the same type, status, footer and slots. Each look is baked once into a
   texture that every card with that look shows as a sprite, so a card costs one quad to
   draw and nothing to create when its look already exists. */
const RESOLUTION = 2
/* Room around the card for the drop shadow below it and the selection outline around it. */
export const ART_PAD = 8
/* Looks no card shows right now, kept so that toggling a selection or a press does not
   bake the same look again. */
const SPARE = 32

/* A look baked under one palette is wrong under the next, so each palette gets its own keys. */
const palettes = new WeakMap<Palette, number>()
let palettesSeen = 0
export const paletteId = (colors: Palette): number => {
  const known = palettes.get(colors)
  if (known !== undefined) return known
  palettesSeen += 1
  palettes.set(colors, palettesSeen)
  return palettesSeen
}

type Entry = { texture: Texture; users: number }

export class CardArt {
  private renderer: Renderer | null = null
  private readonly looks = new Map<string, Entry>()
  private readonly spare = new Set<string>()
  private readonly scratch = new Graphics()

  init(renderer: Renderer): void {
    this.renderer = renderer
    this.scratch.context.batchMode = 'batch'
  }

  /** Takes the texture for `key`, baking it with `draw` the first time. */
  take(key: string, height: number, draw: (g: Graphics) => void): Texture | null {
    const known = this.looks.get(key)
    if (known) {
      known.users += 1
      this.spare.delete(key)
      return known.texture
    }
    const renderer = this.renderer
    if (!renderer) return null
    this.scratch.clear()
    draw(this.scratch)
    const texture = renderer.generateTexture({
      target: this.scratch,
      resolution: RESOLUTION,
      frame: new Rectangle(-ART_PAD, -ART_PAD, CARD_W + ART_PAD * 2, height + ART_PAD * 2),
    })
    this.looks.set(key, { texture, users: 1 })
    return texture
  }

  release(key: string): void {
    const entry = this.looks.get(key)
    if (!entry) return
    entry.users -= 1
    if (entry.users > 0) return
    this.spare.add(key)
    for (const old of this.spare) {
      if (this.spare.size <= SPARE) break
      this.spare.delete(old)
      this.looks.get(old)?.texture.destroy(true)
      this.looks.delete(old)
    }
  }

  get size(): number {
    return this.looks.size
  }

  destroy(): void {
    for (const entry of this.looks.values()) entry.texture.destroy(true)
    this.looks.clear()
    this.spare.clear()
    this.scratch.destroy()
    this.renderer = null
  }
}
