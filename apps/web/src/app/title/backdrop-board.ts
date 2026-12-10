import { CARD_W, heightOf } from '@quorum/ui/board/geometry'
import { reducedMotion } from '@quorum/ui/board/motion'
import { bigBoard } from '@quorum/ui/board/stress'
import type { Game } from '@quorum/simulation/state'
import type { Locale } from '../../i18n/index.ts'

/* Seconds the camera takes from one box of the Design to the next. */
const LEG_S = 16
/* Pixels per world unit in the picture. The camera shows it about twice as
   large, and the stretch does most of the blurring. */
const RESOLUTION = 0.3
/* World units of floor kept around the outer cards, for the boxes' frames. */
const PAD = 80
/* Seconds between two points of the camera's path; the compositor runs a
   straight line between them, too short to see the bend. */
const STEP_S = 0.25

type Pt = Readonly<{ x: number; y: number }>
type Bounds = Readonly<{ left: number; top: number; right: number; bottom: number }> & Pt

/* A point on the closed Catmull-Rom curve through `stops`, at `at` legs
   along it: the camera passes through every stop without a corner. */
const along = (stops: ReadonlyArray<Pt>, at: number): Pt => {
  const n = stops.length
  const leg = Math.floor(at)
  const u = at - leg
  const stop = (offset: number) => stops[(((leg + offset) % n) + n) % n]!
  const [a, b, c, d] = [stop(-1), stop(0), stop(1), stop(2)]
  const curve = (p0: number, p1: number, p2: number, p3: number) =>
    0.5 *
    (2 * p1 +
      (p2 - p0) * u +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u +
      (3 * p1 - p0 - 3 * p2 + p3) * u * u * u)
  return { x: curve(a.x, b.x, c.x, d.x), y: curve(a.y, b.y, c.y, d.y) }
}

const boundsOf = (nodes: Game['nodes']): Bounds => {
  const left = Math.min(...nodes.map((node) => node.x))
  const top = Math.min(...nodes.map((node) => node.y))
  const right = Math.max(...nodes.map((node) => node.x + CARD_W))
  const bottom = Math.max(...nodes.map((node) => node.y + heightOf(node.type)))
  return { left, top, right, bottom, x: (left + right) / 2, y: (top + bottom) / 2 }
}

const theme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/* Pictures already painted this session, by locale and theme. */
const pictures = new Map<string, HTMLCanvasElement>()

/* Pictures painted on earlier visits, kept per release so a new build paints
   its own. A development build paints every time. The name stays outside the
   service worker's `quorum-` caches: it deletes those on an update and reloads. */
const SHELF = 'title-backdrop-'
const release: string | undefined = import.meta.env.VITE_SENTRY_RELEASE
const shelf =
  release === undefined || release === '' || !('caches' in window) ? null : SHELF + release
const shelfKey = (key: string) => new Request(`/backdrop/${key}.webp`)

const fromShelf = async (key: string): Promise<HTMLCanvasElement | null> => {
  if (shelf === null) return null
  try {
    const response = await (await caches.open(shelf)).match(shelfKey(key))
    if (!response) return null
    const bitmap = await createImageBitmap(await response.blob())
    const picture = document.createElement('canvas')
    picture.width = bitmap.width
    picture.height = bitmap.height
    picture.getContext('bitmaprenderer')?.transferFromImageBitmap(bitmap)
    return picture
  } catch {
    return null
  }
}

/* Keeps `blob` for this release and drops the pictures of earlier ones. */
const store = async (shelf: string, key: string, blob: Blob): Promise<void> => {
  const stale = (await caches.keys()).filter((name) => name.startsWith(SHELF) && name !== shelf)
  await Promise.all(stale.map((name) => caches.delete(name)))
  await (await caches.open(shelf)).put(shelfKey(key), new Response(blob))
}

const toShelf = (key: string, picture: HTMLCanvasElement): void => {
  if (shelf === null) return
  picture.toBlob(
    (blob) => {
      if (blob !== null) store(shelf, key, blob).catch(() => undefined)
    },
    'image/webp',
    0.9,
  )
}

/* The picture of the Design for this locale and theme: from this session,
   from an earlier visit, or painted now with Pixi, which loads only then. */
const pictureOf = async (
  game: Game,
  frame: Readonly<{ x: number; y: number; width: number; height: number }>,
  locale: Locale,
): Promise<HTMLCanvasElement | null> => {
  const key = `${locale}-${theme()}`
  const picture =
    pictures.get(key) ??
    (await fromShelf(key)) ??
    (await import('./paint-design.ts').then((module) =>
      module.paintDesign(game, frame, RESOLUTION, locale).then((painted) => {
        if (painted !== null) toShelf(key, painted)
        return painted
      }),
    ))
  if (picture !== null) pictures.set(key, picture)
  return picture
}

/* Shows a picture of the big demo board and tours the camera through each
   box of the Design by moving that picture on the compositor, near enough
   that every card reads as a card. Returns the function that stops it. */
export const runBackdrop = async (host: HTMLElement, locale: Locale): Promise<() => void> => {
  const game = bigBoard()
  const design = boundsOf(game.nodes)
  const stops: ReadonlyArray<Pt> =
    game.boxes.length === 0
      ? [design]
      : game.boxes.map((box) => boundsOf(game.nodes.filter((node) => box.nodes.includes(node.id))))
  const frame = {
    x: design.left - PAD,
    y: design.top - PAD,
    width: design.right - design.left + 2 * PAD,
    height: design.bottom - design.top + 2 * PAD,
  }
  const loop = stops.length * LEG_S
  /* A whole number of breaths per loop, each near a minute, so the loop closes. */
  const breaths = Math.max(1, Math.round(loop / (2 * Math.PI * 9)))
  /* Keeps the view inside the Design, so no frame shows the empty floor
     past its outer cards. A view wider than the Design stays centred. */
  const inside = (at: number, half: number, low: number, high: number, middle: number) =>
    high - low <= 2 * half ? middle : Math.min(high - half, Math.max(low + half, at))
  const aimAt = (t: number, w: number, h: number) => {
    const at = along(stops, t / LEG_S)
    /* About 1,400 world units from top to bottom: a box and its neighbours. */
    const scale =
      Math.min(0.75, Math.max(0.45, h / 1400)) *
      (1 + 0.05 * Math.sin((2 * Math.PI * breaths * t) / loop))
    const x = inside(at.x, w / 2 / scale, design.left, design.right, design.x)
    const y = inside(at.y, h / 2 / scale, design.top, design.bottom, design.y)
    return `translate(${w / 2 - (x - frame.x) * scale}px, ${h / 2 - (y - frame.y) * scale}px) scale(${scale / RESOLUTION})`
  }

  let picture: HTMLCanvasElement | null = null
  let tour: Animation | null = null
  let stopped = false
  let shownTheme = theme()
  let still = reducedMotion()

  const aim = () => {
    if (picture === null) return
    const { clientWidth: w, clientHeight: h } = host
    if (w === 0 || h === 0) return
    const time = tour?.currentTime ?? 0
    tour?.cancel()
    tour = null
    if (still) {
      picture.style.transform = aimAt(0, w, h)
      return
    }
    const frames: Array<Keyframe> = []
    for (let t = 0; t <= loop; t += STEP_S) frames.push({ transform: aimAt(t, w, h) })
    tour = picture.animate(frames, { duration: loop * 1000, iterations: Infinity })
    tour.currentTime = time
  }

  /* One picture at a time, so a theme flipped mid-paint waits its turn. */
  let painting: Promise<void> = Promise.resolve()
  const show = () => (painting = painting.then(repaint))
  const repaint = async () => {
    if (stopped) return
    const next = await pictureOf(game, frame, locale)
    if (stopped) return
    if (next === null) {
      host.setAttribute('data-unavailable', '')
      return
    }
    if (next !== picture) {
      picture?.remove()
      picture = next
      Object.assign(picture.style, {
        position: 'absolute',
        left: '0',
        top: '0',
        width: `${picture.width}px`,
        height: `${picture.height}px`,
        transformOrigin: '0 0',
        willChange: 'transform',
      })
      host.prepend(picture)
    }
    aim()
  }

  const resized = new ResizeObserver(aim)
  resized.observe(host)
  /* The theme repaints the picture; a change of motion starts or holds the tour. */
  const settings = new MutationObserver(() => {
    if (shownTheme !== theme()) {
      shownTheme = theme()
      void show()
    } else if (still !== reducedMotion()) {
      still = reducedMotion()
      aim()
    }
  })
  settings.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-motion'],
  })
  await show()
  return () => {
    stopped = true
    resized.disconnect()
    settings.disconnect()
    tour?.cancel()
    picture?.remove()
  }
}
