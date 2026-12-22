import { FillGradient } from 'pixi.js'
import { type BuildGroup } from '@quorum/simulation/catalog'

let pixel: CanvasRenderingContext2D | null | undefined

const toInt = (value: string, under: string): number => {
  if (pixel === undefined) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    pixel = canvas.getContext('2d', { willReadFrequently: true })
  }
  if (!pixel) return 0
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = '#ffffff'
  pixel.fillStyle = under
  pixel.fillRect(0, 0, 1, 1)
  pixel.fillStyle = '#000000'
  pixel.fillStyle = value
  pixel.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = pixel.getImageData(0, 0, 1, 1).data
  return (r << 16) | (g << 8) | b
}

const colors = new Map<string, number>()
let probe: HTMLSpanElement | null = null

const probeOf = (): HTMLSpanElement => {
  probe ??= document.createElement('span')
  probe.style.display = 'none'
  if (!probe.isConnected) document.body.append(probe)
  return probe
}

const token = (name: string, fallback: string): number => {
  const cached = colors.get(name)
  if (cached !== undefined) return cached
  const probe = probeOf()
  probe.style.color = 'var(--card, #ffffff)'
  const card = getComputedStyle(probe).color
  probe.style.color = `var(${name}, ${fallback})`
  const value = toInt(getComputedStyle(probe).color, card)
  colors.set(name, value)
  return value
}

const amount = (name: string, fallback: number): number => {
  const value = Number.parseFloat(getComputedStyle(probeOf()).getPropertyValue(name))
  return Number.isFinite(value) ? value : fallback
}

const resolvePalette = () => ({
  canvas: token('--canvas', '#f1f4f9'),
  card: token('--card', '#ffffff'),
  well: token('--well', '#eeeef0'),
  border: token('--input', '#d5ddea'),
  edge: token('--edge-solid', '#9aa8bf'),
  accent: token('--primary-strong', '#4f7fe0'),
  fillTop: token('--board-action-top', '#4a4a50'),
  fillBottom: token('--board-action-bottom', '#2a2a2e'),
  onFill: token('--on-board-action', '#ffffff'),
  ink: token('--foreground', '#16233d'),
  shade: token('--board-shade', '#16233d'),
  wireMute: amount('--board-wire-mute', 0),
  muted: token('--muted-foreground', '#5c6b85'),
  track: token('--muted', '#eef2f8'),
  ok: token('--ok', '#1a8a51'),
  warn: token('--warn', '#cd7d09'),
  danger: token('--danger', '#c72e2b'),
  groups: {
    edge: token('--group-edge', '#3a9ad9'),
    compute: token('--group-compute', '#6c4fe0'),
    data: token('--group-data', '#1fa59a'),
    ops: token('--group-ops', '#d43d93'),
  } satisfies Record<BuildGroup, number>,
})

export type Palette = ReturnType<typeof resolvePalette>

let resolved: Palette | null = null

export const palette = (): Palette => (resolved ??= resolvePalette())

export const resetPalette = (): void => {
  colors.clear()
  resolved = null
}

/** Reads the colours of a theme the page does not wear yet. Only the hidden probe wears it,
    so nothing on screen changes. */
export const preparePalette = (dark: boolean): void => {
  resetPalette()
  const probe = probeOf()
  probe.className = dark ? 'dark' : ''
  palette()
  probe.className = ''
}

export const mix = (a: number, b: number, t: number): number => {
  const channel = (shift: number) =>
    Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t) << shift
  return channel(16) | channel(8) | channel(0)
}

const gradients = new Map<string, FillGradient>()

export const gradient = (top: number, bottom: number, across = false): FillGradient => {
  const key = `${top}:${bottom}:${across}`
  const cached = gradients.get(key)
  if (cached) return cached
  const made = new FillGradient({
    type: 'linear',
    start: { x: 0, y: 0 },
    end: across ? { x: 1, y: 0 } : { x: 0, y: 1 },
    colorStops: [
      { offset: 0, color: top },
      { offset: 1, color: bottom },
    ],
    textureSpace: 'local',
  })
  gradients.set(key, made)
  return made
}

export const gradientX = (left: number, right: number): FillGradient => gradient(left, right, true)

/* A lit lens: bright off-centre, the colour at mid radius, darker at the rim. */
export const radial = (centre: number, mid: number, rim: number): FillGradient => {
  const key = `radial:${centre}:${mid}:${rim}`
  const cached = gradients.get(key)
  if (cached) return cached
  const made = new FillGradient({
    type: 'radial',
    center: { x: 0.38, y: 0.32 },
    innerRadius: 0,
    outerCenter: { x: 0.38, y: 0.32 },
    outerRadius: 0.75,
    colorStops: [
      { offset: 0, color: centre },
      { offset: 0.55, color: mid },
      { offset: 1, color: rim },
    ],
    textureSpace: 'local',
  })
  gradients.set(key, made)
  return made
}
