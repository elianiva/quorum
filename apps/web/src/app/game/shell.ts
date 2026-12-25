import { Component, Mount } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import { EYEBROW, FIGURE, FLOAT, WELL } from '@quorum/ui/game/bits'
import { Effect } from 'effect'
import { X } from 'lucide'
import { Message } from '../../game/message.ts'
import type { Messages } from '../../i18n/messages.ts'
import { icon } from '../ui/icon.ts'
import { button, type Child, type Content } from './inspector/shared.ts'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const PanelFocus = Mount.make('PanelFocus', {}, (element: HTMLElement) =>
  Effect.scoped(
    Effect.gen(function* () {
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const before =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
          element.focus()
          const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Tab') return
            /* A hidden control takes no focus, so it cannot mark either end. */
            const items = [...element.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
              (item) => item.getClientRects().length > 0,
            )
            const first = items[0]
            const last = items[items.length - 1]
            if (first === undefined || last === undefined) return
            if (
              event.shiftKey &&
              (document.activeElement === first || document.activeElement === element)
            ) {
              event.preventDefault()
              last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault()
              first.focus()
            }
          }
          element.addEventListener('keydown', onKeyDown)
          return () => {
            element.removeEventListener('keydown', onKeyDown)
            if (
              element.contains(document.activeElement) ||
              document.activeElement === document.body
            )
              before?.focus()
          }
        }),
        (cleanup) => Effect.sync(cleanup),
      )
      return yield* Effect.never
    }),
  ).pipe(Effect.as(Component.noop)),
)

const OVERLAY = cx(
  'modal-overlay',
  css({
    position: 'absolute',
    inset: '0',
    zIndex: '30',
    display: 'grid',
    /* The row is as tall as the window, not as its content, so a dialog that grows scrolls inside
       and does not move. */
    gridTemplateRows: 'minmax(0, 1fr)',
    placeItems: 'center',
    padding: '6',
    _compact: { padding: '0' },
    _short: {
      '[data-toast="on"] &': { paddingTop: '3rem !important' },
    },
  }),
)

const DIALOG = cx(
  'round-ends',
  css({
    display: 'flex',
    maxHeight: '100%',
    width: '100%',
    flexDirection: 'column',
    outlineStyle: 'none',
    _compact: {
      height: '100%',
      maxHeight: 'none',
      maxWidth: 'none',
      borderRadius: '0',
      paddingBottom: 'env(safe-area-inset-bottom)',
      boxShadow: 'none',
    },
  }),
)

const SHELL_HEAD = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '4',
  paddingInline: '5',
  paddingTop: '4',
  paddingBottom: '3',
  _compact: {
    paddingInline: '4',
    paddingTop: 'max(12px,env(safe-area-inset-top))',
  },
})

export const SHELL_TITLE = css({
  fontSize: 'type.17',
  fontWeight: 'semibold',
  letterSpacing: 'tight',
})

const SHELL_TOOLS = css({ display: 'flex', alignItems: 'center', gap: '3' })

const SHELL_CLOSE = css({
  color: 'mutedForeground',
  _compact: {
    width: '11',
    height: '11',
  },
})

/** The frame every game panel shares: an overlay and a dialog that traps focus, with a title,
    the panel's own tools, and a close button. A panel with tabs passes its own `lead`. */
export const shell = (
  h: H<Message>,
  t: Messages,
  title: string,
  right: ReadonlyArray<Child>,
  body: ReadonlyArray<Child>,
  width: string,
  lead: Child = h.span.class(SHELL_TITLE).children(title),
): Content =>
  h.div
    .attr('data-exit', 'gesture')
    .class(OVERLAY)
    .children(
      h.div
        .key(title)
        .attr('role', 'dialog')
        .attr('aria-modal', 'true')
        .attr('aria-label', title)
        .attr('tabindex', '-1')
        .onMount(PanelFocus({}))
        .class(cx(DIALOG, width, FLOAT, 'enter-modal'))
        .children(
          h.div.class(SHELL_HEAD).children(
            lead,
            h.div.class(SHELL_TOOLS).children(
              ...right,
              button(
                h,
                {
                  onClick: Message.PanelClosed(),
                  variant: 'ghost',
                  size: 'icon',
                  className: SHELL_CLOSE,
                  attributes: { 'aria-label': t.panels.closeEsc },
                },
                icon(h, X, css({ width: '4', height: '4' })),
              ),
            ),
          ),
          ...body,
        ),
    )

export const stat = (h: H<Message>, name: string, value: string): Content =>
  h.div
    .key(name)
    .class(
      css({
        display: 'flex',
        flexDirection: 'column',
        gap: '1',
        paddingInline: '4',
        paddingBlock: '3',
      }),
    )
    .children(
      h.span.class(EYEBROW).children(name),
      h.span.class(cx(FIGURE, css({ fontSize: 'type.18' }))).children(value),
    )

export const stats = (h: H<Message>, columns: string, children: ReadonlyArray<Child>): Content =>
  h.div
    .class(
      cx(
        css({
          display: 'grid',
          width: '100%',
          '& > :not(:last-child)': {
            borderRightWidth: '1px',
            borderRightStyle: 'solid',
            borderColor: 'hairline',
          },
        }),
        WELL,
        columns,
      ),
    )
    .children(...children)
