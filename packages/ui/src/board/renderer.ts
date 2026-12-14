import 'pixi.js/unsafe-eval'
import { autoDetectRenderer, type Renderer, type RendererPreference } from 'pixi.js'
import { CardArt } from './card-art.ts'
import { palette } from './palette.ts'
import { resetText } from './text.ts'
import type { StartPhase } from './types.ts'

/* Every board on a page draws through one renderer, so a board that mounts again, a board
   that starts over, and the title's picture reuse its GPU device and its baked card art
   instead of making their own. A WebGL context draws into one canvas, so the canvas sits in
   the newest board on screen, and goes back to the one before it when that board leaves. */

/** What the page renderer asks of a board that draws through it. */
export type Tenant = {
  /** Where the canvas goes while this board holds it. */
  readonly surface: HTMLElement
  /** The element whose size the canvas takes. */
  readonly host: HTMLElement
  /** The board holds the canvas again, and draws. */
  redraw(): void
  /** The card art was baked again, so the board builds its cards again. */
  repaint(): void
  /** The board starts over in the same renderer. */
  restart(reason: RestartReason): void
}

export type RestartReason = 'context' | 'fonts'

type Movable = { readonly parentNode: unknown; remove(): void }
type Holder<C> = Readonly<{ surface: { append(child: C): void } }>

/** Which board on screen holds the one canvas: the newest one that has not left. */
export class Screen<C extends Movable, T extends Holder<C>> {
  private readonly stack: Array<T> = []

  constructor(
    private readonly canvas: C,
    private readonly show: (holder: T) => void,
  ) {}

  holder(): T | null {
    return this.stack.at(-1) ?? null
  }

  enter(board: T): void {
    this.stack.push(board)
    this.place()
  }

  leave(board: T): void {
    const at = this.stack.indexOf(board)
    if (at < 0) return
    const held = at === this.stack.length - 1
    this.stack.splice(at, 1)
    if (held) this.place()
  }

  private place(): void {
    const holder = this.holder()
    if (holder === null) {
      this.canvas.remove()
      return
    }
    if (this.canvas.parentNode !== holder.surface) holder.surface.append(this.canvas)
    this.show(holder)
  }
}

/* A board waits this long for its fonts. A board that starts sooner sets its labels in
   the fallback font, and starts over once the fonts arrive. */
const FONT_WAIT_MS = 1000

const isWebKit = (): boolean =>
  /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent)

/* Pixi asks for an adapter itself when WebGPU comes first, and falls back to WebGL. */
const preference = (): Array<RendererPreference> =>
  isWebKit() || !navigator.gpu ? ['webgl'] : ['webgpu', 'webgl']

export class PageRenderer {
  readonly art: CardArt
  private readonly tenants = new Set<Tenant>()
  readonly screen: Screen<HTMLCanvasElement, Tenant>

  constructor(
    readonly renderer: Renderer,
    canvas: HTMLCanvasElement,
  ) {
    this.art = new CardArt(renderer)
    this.screen = new Screen(canvas, (holder: Tenant) => {
      this.resize(holder)
      holder.redraw()
    })
    /* After a lost WebGPU device or WebGL context, Pixi restores the renderer, but every
       texture drawn on the GPU comes back empty: the art is baked again and every board
       starts over. */
    renderer.runners.contextChange.add({
      contextChange: () => queueMicrotask(() => this.contextChanged()),
    })
  }

  get backend(): 'webgpu' | 'webgl' {
    return this.renderer.name === 'webgpu' ? 'webgpu' : 'webgl'
  }

  /** Adds a board. A board on screen takes the canvas from the board that held it. */
  join(tenant: Tenant, onScreen: boolean): void {
    /* A palette that changed since the last board left is baked before this board builds
       a card, and the boards still drawing build theirs again. */
    if (this.art.bake(palette())) for (const other of this.tenants) other.repaint()
    this.tenants.add(tenant)
    if (onScreen) this.screen.enter(tenant)
  }

  leave(tenant: Tenant): void {
    this.tenants.delete(tenant)
    this.screen.leave(tenant)
  }

  holds(tenant: Tenant): boolean {
    return this.screen.holder() === tenant
  }

  /** Sizes the canvas to the host of the board that holds it. */
  resize(tenant: Tenant): void {
    if (!this.holds(tenant)) return
    const { clientWidth: w, clientHeight: h } = tenant.host
    if (w > 0 && h > 0) this.renderer.resize(w, h)
  }

  /** Bakes the card art for the palette now in use; true when the palette changed. */
  rebake(): boolean {
    return this.art.bake(palette())
  }

  private contextChanged(): void {
    this.art.bakeShared()
    this.art.bake(palette(), true)
    this.restartAll('context')
  }

  fontsArrived(): void {
    resetText()
    this.restartAll('fonts')
  }

  /* A board that starts over leaves the set and its replacement joins it, so this walks
     a copy: a replacement must not start over a second time. */
  private restartAll(reason: RestartReason): void {
    for (const tenant of Array.from(this.tenants)) tenant.restart(reason)
  }
}

/** The page renderer while it starts: the phase it is in and how long each phase took. */
export type PageStart = {
  phase: Exclude<StartPhase, 'scene'>
  readonly took: Partial<Record<StartPhase, number>>
  ready: PageRenderer | null
}

let page: Readonly<{ start: PageStart; promise: Promise<PageRenderer> }> | null = null

const create = async (start: PageStart): Promise<PageRenderer> => {
  const began = performance.now()
  /* The fonts download while the GPU device is created. */
  const fonts = Promise.all([
    document.fonts.load('600 13px "Geist"'),
    document.fonts.load('500 10px "Geist Mono"'),
  ]).then(
    () => true,
    () => true,
  )
  const inTime = Promise.race([
    fonts,
    new Promise<false>((resolve) => setTimeout(() => resolve(false), FONT_WAIT_MS)),
  ])
  const resolution = Math.min(window.devicePixelRatio || 1, 2)
  const canvas = document.createElement('canvas')
  const renderer = await autoDetectRenderer({
    canvas,
    preference: preference(),
    /* Clear to transparent: the host paints the lit shell behind the board. */
    backgroundAlpha: 0,
    /* At 2x the edges look the same without MSAA, and its 4x target was a
       third of the board's GPU time on a Retina screen. */
    antialias: resolution < 2,
    resolution,
    autoDensity: true,
    width: 1,
    height: 1,
  })
  let at = performance.now()
  start.took.device = at - began
  start.phase = 'fonts'
  const loaded = await inTime
  start.took.fonts = performance.now() - at
  at = performance.now()
  start.phase = 'art'
  const made = new PageRenderer(renderer, canvas)
  made.art.bakeShared()
  made.art.bake(palette())
  start.took.art = performance.now() - at
  if (!loaded) void fonts.then(() => made.fontsArrived())
  start.ready = made
  return made
}

/** The page's renderer, started on first use. A renderer that failed to start is tried
    again by the next board. */
export const pageRenderer = (): Readonly<{
  start: PageStart
  promise: Promise<PageRenderer>
}> => {
  if (page !== null) return page
  const start: PageStart = { phase: 'device', took: {}, ready: null }
  const promise = create(start).catch((error: unknown) => {
    if (page?.start === start) page = null
    throw error
  })
  page = { start, promise }
  return page
}

/** The page renderer, when it has started. */
export const startedRenderer = (): PageRenderer | null => page?.start.ready ?? null
