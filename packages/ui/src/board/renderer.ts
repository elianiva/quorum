import 'pixi.js/unsafe-eval'
import { WebGLRenderer, type Container } from 'pixi.js'
import { CardArt } from './card-art.ts'
import { palette } from './palette.ts'
import { resetText } from './text.ts'
import type { StartPhase } from './types.ts'

/* Every board on a page draws through one renderer, so a board that mounts again, a board
   that starts over, and the title's picture reuse its GPU device and its baked card art
   instead of making their own. A WebGL context draws into one canvas. A board alone on the page,
   as in the game, shows that canvas. Boards that share a wiki page each show a 2D canvas, and
   the renderer copies every frame it draws for them. */

/** What the page renderer asks of a board that draws through it. */
export type Tenant = {
  /** Where the board's canvas goes. */
  readonly surface: HTMLElement
  /** The element whose size the canvas takes. */
  readonly host: HTMLElement
  /** The board's canvas is empty, so the board draws at once. */
  redraw(): void
  /** The card art was baked again, so the board builds its cards again. */
  repaint(): void
  /** The board starts over in the same renderer. */
  restart(reason: RestartReason): void
}

export type RestartReason = 'context' | 'fonts'

type Removable = { remove(): void }
type Holder<C> = Readonly<{ surface: { append(child: C): void } }>

/** Which canvas each board on the page shows: the renderer's own while there is one board,
    and a copy for each board while there are more. */
export class Screen<C extends Removable, T extends Holder<C>> {
  /* Each board's copy, or null for a board that shows the renderer's canvas. */
  private readonly boards = new Map<T, C | null>()

  constructor(
    private readonly canvas: C,
    private readonly makeCopy: () => C,
    /** A board that was already on the page got another canvas, which is still empty. */
    private readonly moved: (board: T) => void,
  ) {}

  /** The board's copy, null for the renderer's canvas, or undefined once the board has left. */
  copyOf(board: T): C | null | undefined {
    return this.boards.get(board)
  }

  enter(board: T): void {
    this.boards.set(board, null)
    if (this.boards.size === 1) {
      board.surface.append(this.canvas)
      return
    }
    this.canvas.remove()
    for (const [other, copy] of this.boards) {
      if (copy !== null) continue
      const made = this.makeCopy()
      this.boards.set(other, made)
      other.surface.append(made)
      if (other !== board) this.moved(other)
    }
  }

  leave(board: T): void {
    const left = this.boards.get(board)
    if (left === undefined) return
    this.boards.delete(board)
    ;(left ?? this.canvas).remove()
    if (this.boards.size !== 1) return
    for (const [last, copy] of this.boards) {
      copy?.remove()
      this.boards.set(last, null)
      last.surface.append(this.canvas)
      this.moved(last)
    }
  }
}

/* A board waits this long for its fonts. A board that starts sooner sets its labels in
   the fallback font, and starts over once the fonts arrive. */
const FONT_WAIT_MS = 1000

export class PageRenderer {
  readonly art: CardArt
  private readonly tenants = new Set<Tenant>()
  readonly screen: Screen<HTMLCanvasElement, Tenant>

  constructor(
    readonly renderer: WebGLRenderer,
    canvas: HTMLCanvasElement,
  ) {
    this.art = new CardArt(renderer)
    this.screen = new Screen(
      canvas,
      () => document.createElement('canvas'),
      (tenant: Tenant) => {
        this.resize(tenant)
        tenant.redraw()
      },
    )
    /* After a lost WebGL context, Pixi restores the renderer, but every texture drawn on
       the GPU comes back empty: the art is baked again and every board starts over. */
    renderer.runners.contextChange.add({
      contextChange: () => queueMicrotask(() => this.contextChanged()),
    })
  }

  /** Adds a board, and gives it a canvas. */
  join(tenant: Tenant): void {
    /* A palette that changed since the last board left is baked before this board builds
       a card, and the boards still drawing build theirs again. */
    if (this.art.bake(palette())) for (const other of this.tenants) other.repaint()
    this.tenants.add(tenant)
    this.screen.enter(tenant)
  }

  leave(tenant: Tenant): void {
    this.tenants.delete(tenant)
    this.screen.leave(tenant)
  }

  /** Draws a board's scene to the canvas it shows. */
  draw(tenant: Tenant, stage: Container): void {
    const copy = this.screen.copyOf(tenant)
    if (copy === undefined) return
    if (copy === null) {
      this.renderer.render({ container: stage })
      return
    }
    const { clientWidth: w, clientHeight: h } = tenant.host
    const context = copy.getContext('2d')
    if (w === 0 || h === 0 || context === null) return
    /* The canvas only grows while boards share it: boards of two sizes would otherwise
       allocate its buffer again on every frame. */
    const { screen, resolution } = this.renderer
    if (screen.width < w || screen.height < h)
      this.renderer.resize(Math.max(screen.width, w), Math.max(screen.height, h))
    const width = Math.round(w * resolution)
    const height = Math.round(h * resolution)
    if (copy.width !== width || copy.height !== height) {
      copy.width = width
      copy.height = height
      copy.style.width = `${w}px`
      copy.style.height = `${h}px`
    }
    this.renderer.render({ container: stage })
    context.clearRect(0, 0, width, height)
    context.drawImage(this.renderer.canvas, 0, 0, width, height, 0, 0, width, height)
  }

  /** Sizes the renderer's canvas to the host of the board that shows it. A copy takes its
      size when its board draws. */
  resize(tenant: Tenant): void {
    if (this.screen.copyOf(tenant) !== null) return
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
  /** A board has drawn through it, and reported this start. */
  served: boolean
}

let page: Readonly<{ start: PageStart; promise: Promise<PageRenderer> }> | null = null

const create = async (start: PageStart): Promise<PageRenderer> => {
  const began = performance.now()
  /* The fonts download while the WebGL context is created. */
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
  /* WebGPU drew no faster than WebGL here, and cost an adapter request at start. */
  const renderer = new WebGLRenderer()
  await renderer.init({
    canvas,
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
  const start: PageStart = { phase: 'device', took: {}, ready: null, served: false }
  const promise = create(start).catch((error: unknown) => {
    if (page?.start === start) page = null
    throw error
  })
  page = { start, promise }
  return page
}

/** The page renderer, when it has started. */
export const startedRenderer = (): PageRenderer | null => page?.start.ready ?? null
