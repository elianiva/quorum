import { Component, Mount } from 'effect/ui'
import { Effect } from 'effect'
import { play } from '../../game/sound.ts'

const ACTIVE = '.qm-page.is-active'
const LEAVE_MS = 220
const RISE_MS = 280

const depthOf = (node: Element | null) => Number((node as HTMLElement | null)?.dataset.depth ?? 0)

/* The sheet deck's motion, which the view cannot say: a sheet that closes
   drops away over the page it uncovers, the uncovered page stays still (the
   main board does not boot again), and
   the focus returns to the line that opened the closed page. */
export const SheetDeck = Mount.make('TitleSheetDeck', {}, (element: HTMLElement) =>
  Effect.scoped(
    Effect.gen(function* () {
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const deck = element.querySelector<HTMLElement>('.qm-deck')!
          const ghosts = element.querySelector<HTMLElement>('.qm-ghosts')!
          /* Where the open sheet sat and how far it scrolled, kept for its ghost. */
          let last: { top: number; left: number; width: number; height: number; scroll: number } = {
            top: 0,
            left: 0,
            width: 0,
            height: 0,
            scroll: 0,
          }
          const measure = () => {
            const sheet = deck.querySelector<HTMLElement>('.qm-sheet')
            if (!sheet) return
            const box = sheet.getBoundingClientRect()
            const origin = element.getBoundingClientRect()
            last = {
              top: box.top - origin.top,
              left: box.left - origin.left,
              width: box.width,
              height: box.height,
              scroll: sheet.scrollTop,
            }
          }
          let timer = 0
          const observer = new MutationObserver((records) => {
            const open = deck.querySelector<HTMLElement>(ACTIVE)
            const depth = depthOf(open)
            let closed: HTMLElement | null = null
            let opened = false
            for (const record of records) {
              if (record.target !== deck) continue
              for (const node of record.removedNodes)
                if (
                  node instanceof HTMLElement &&
                  node.matches('.qm-page') &&
                  depthOf(node) > depth
                )
                  closed = node
              for (const node of record.addedNodes)
                if (node instanceof HTMLElement && node.matches('.qm-sheet')) opened = true
            }
            if (closed) {
              open?.classList.add('is-under')
              if (closed.classList.contains('qm-sheet')) {
                const ghost = closed.cloneNode(true) as HTMLElement
                ghost.classList.remove('is-active', 'is-under')
                for (const marked of ghost.querySelectorAll('[id]')) marked.removeAttribute('id')
                ghost.setAttribute('aria-hidden', 'true')
                Object.assign(ghost.style, {
                  top: `${last.top}px`,
                  left: `${last.left}px`,
                  width: `${last.width}px`,
                  height: `${last.height}px`,
                })
                ghosts.append(ghost)
                ghost.scrollTop = last.scroll
                setTimeout(() => ghost.remove(), LEAVE_MS)
              }
              const from = closed.dataset.from
              requestAnimationFrame(() => {
                const line = from
                  ? open?.querySelector<HTMLElement>(`[data-key="${CSS.escape(from)}"]`)
                  : null
                line?.focus({ preventScroll: true })
                line?.scrollIntoView({ block: 'nearest' })
              })
            } else if (opened) {
              clearTimeout(timer)
              timer = window.setTimeout(() => play('settle'), RISE_MS)
            }
            requestAnimationFrame(measure)
          })
          observer.observe(deck, { childList: true })
          const onScroll = (event: Event) => {
            if (event.target instanceof HTMLElement && event.target.matches('.qm-sheet'))
              last.scroll = event.target.scrollTop
          }
          const resize = new ResizeObserver(measure)
          resize.observe(element)
          deck.addEventListener('scroll', onScroll, true)
          measure()
          return () => {
            observer.disconnect()
            resize.disconnect()
            deck.removeEventListener('scroll', onScroll, true)
            clearTimeout(timer)
          }
        }),
        (cleanup) => Effect.sync(cleanup),
      )
      return yield* Effect.never
    }),
  ).pipe(Effect.as(Component.noop)),
)
