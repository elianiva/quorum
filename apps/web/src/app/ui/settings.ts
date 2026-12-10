import { Component, Mount } from 'effect/ui'
import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { Effect } from 'effect'
import { cx } from '@quorum/styled-system/css'
import { supportedLocales } from '@/i18n/index.ts'
import type { Setting, SettingSection } from '@/game/settings.ts'
import * as S from '@/game/title-styles.ts'
import { icon } from './icon.ts'

/* The arc a knob's ring follows: 270°, open at the bottom. */
const KNOB_ARC = 'M12.2 51.8 A28 28 0 1 1 51.8 51.8'

/* A knob turns by dragging up or down or by the wheel. Each turn sets the
   hidden range input, whose input event carries the new level. */
const KnobDrag = Mount.make('SettingsKnobDrag', {}, (knob: HTMLElement) =>
  Effect.scoped(
    Effect.gen(function* () {
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const input = knob.querySelector('input')!
          const set = (next: number) => {
            const level = Math.max(0, Math.min(100, Math.round(next / 5) * 5))
            if (input.disabled || String(level) === input.value) return
            input.value = String(level)
            input.dispatchEvent(new Event('input', { bubbles: true }))
          }
          let from: { y: number; level: number } | null = null
          const onDown = (event: PointerEvent) => {
            if (input.disabled) return
            event.preventDefault()
            knob.focus({ preventScroll: true })
            knob.setPointerCapture(event.pointerId)
            from = { y: event.clientY, level: Number(input.value) }
          }
          const onMove = (event: PointerEvent) => {
            if (from) set(from.level + (from.y - event.clientY) / 1.5)
          }
          const onUp = () => {
            from = null
          }
          const onWheel = (event: WheelEvent) => {
            if (input.disabled) return
            event.preventDefault()
            set(Number(input.value) + (event.deltaY < 0 ? 5 : -5))
          }
          knob.addEventListener('pointerdown', onDown)
          knob.addEventListener('pointermove', onMove)
          knob.addEventListener('pointerup', onUp)
          knob.addEventListener('pointercancel', onUp)
          knob.addEventListener('wheel', onWheel, { passive: false })
          return () => {
            knob.removeEventListener('pointerdown', onDown)
            knob.removeEventListener('pointermove', onMove)
            knob.removeEventListener('pointerup', onUp)
            knob.removeEventListener('pointercancel', onUp)
            knob.removeEventListener('wheel', onWheel)
          }
        }),
        (cleanup) => Effect.sync(cleanup),
      )
      return yield* Effect.never
    }),
  ).pipe(Effect.as(Component.noop)),
)

const label = <Msg>(h: H<Msg>, id: string, text: string, message?: Msg): View.Content<Msg> => {
  const span = h.span.attr('id', `${id}-label`).class('qm-setting-label')
  return (message === undefined ? span : span.on('click', () => message)).children(text)
}

/* A level is a knob: the cap turns through 270° and the lit ring shows how
   far, with the level in a readout beside it. */
const knob = <Msg>(row: Extract<Setting<Msg>, { kind: 'level' }>, h: H<Msg>): View.Content<Msg> =>
  h.div
    .key(row.id)
    .class('qm-setting')
    .children(
      label(h, row.id, row.label),
      h.div.class('qm-setting-control').children(
        h.span.class('qm-readout').attr('aria-hidden', 'true').children(`${row.value}%`),
        h.div
          .attr('id', `${row.id}-knob`)
          .attr('role', 'slider')
          .attr('tabindex', '0')
          .attr('aria-valuemin', '0')
          .attr('aria-valuemax', '100')
          .attr('aria-valuenow', String(row.value))
          .attr('aria-valuetext', `${row.value}%`)
          .attr('aria-labelledby', `${row.id}-label`)
          .attr('aria-disabled', row.isDisabled ? 'true' : undefined)
          .attr('data-first', row.id === 'volume' ? '' : undefined)
          .class(S.KNOB)
          .style({ '--turn': `${-135 + row.value * 2.7}deg` })
          .onMount(KnobDrag({}))
          .on(
            'keydown',
            ({ key }) => {
              if (row.isDisabled) return undefined
              const next =
                key === 'ArrowRight' || key === 'PageUp'
                  ? Math.min(100, row.value + 5)
                  : key === 'ArrowLeft' || key === 'PageDown'
                    ? Math.max(0, row.value - 5)
                    : key === 'Home'
                      ? 0
                      : key === 'End'
                        ? 100
                        : null
              return next === null ? undefined : row.change(next)
            },
            { preventDefault: true },
          )
          .children(
            h.svg
              .class('qm-knob-ring')
              .attr('viewBox', '0 0 64 64')
              .attr('aria-hidden', 'true')
              .children(
                h.path
                  .class('qm-knob-track')
                  .attr('d', KNOB_ARC)
                  .attr('pathLength', '100')
                  .children(),
                h.path
                  .class('qm-knob-level')
                  .attr('d', KNOB_ARC)
                  .attr('pathLength', '100')
                  .style({ strokeDasharray: `${row.value} 100` })
                  .children(),
              ),
            h.span.class('qm-knob-cap').attr('aria-hidden', 'true').children(),
            h.input
              .attr('type', 'range')
              .attr('min', '0')
              .attr('max', '100')
              .attr('step', '5')
              .attr('hidden', '')
              .attr('tabindex', '-1')
              .attr('aria-hidden', 'true')
              .value(String(row.value))
              .disabled(row.isDisabled)
              .on('input', ({ value: next }) => row.change(Number(next))),
          ),
      ),
    )

/* An on/off setting is a rocker, like a light switch: the side pressed in
   is the state, and the slot in the paddle lights when it is on. */
const rocker = <Msg>(
  row: Extract<Setting<Msg>, { kind: 'toggle' }>,
  h: H<Msg>,
): View.Content<Msg> =>
  h.div
    .key(row.id)
    .class('qm-setting')
    .children(
      label(h, row.id, row.label, row.message),
      h.button
        .attr('type', 'button')
        .attr('role', 'switch')
        .attr('aria-checked', row.isOn ? 'true' : 'false')
        .attr('aria-labelledby', `${row.id}-label`)
        .class(S.ROCKER)
        .on('click', () => row.message)
        .children(
          h.span
            .class('qm-rocker-paddle')
            .attr('aria-hidden', 'true')
            .children(h.span.class('qm-rocker-led').children()),
        ),
    )

/* The language is a bank of interlocking preset keys: pressing one releases
   the one that was in. */
const presets = <Msg>(
  row: Extract<Setting<Msg>, { kind: 'language' }>,
  h: H<Msg>,
): View.Content<Msg> =>
  h.div
    .key('language')
    .class(cx('qm-setting', 'is-block'))
    .children(
      h.div
        .attr('role', 'radiogroup')
        .attr('aria-labelledby', 'module-language')
        .class(S.PRESETS)
        .children(
          ...supportedLocales.map((choice) =>
            h.button
              .key(`locale-${choice.value}`)
              .attr('type', 'button')
              .attr('role', 'radio')
              .attr('lang', choice.value)
              .attr('aria-checked', choice.value === row.locale ? 'true' : 'false')
              .on('click', () => row.choose(choice.value))
              .children(
                h.span.class('qm-preset-led').attr('aria-hidden', 'true').children(),
                h.span.children(choice.label),
              ),
          ),
        ),
    )

/* A one-shot action is a row that ends in a function key. */
const functionKey = <Msg>(
  row: Extract<Setting<Msg>, { kind: 'action' }>,
  h: H<Msg>,
): View.Content<Msg> => {
  const message = row.message
  const button = h.button
    .key(row.id)
    .attr('type', 'button')
    .class(cx('qm-setting', S.FKEY))
    .disabled(message === null)
  return (message === null ? button : button.on('click', () => message)).children(
    h.span.class('qm-setting-label').children(row.label),
    h.span
      .class('qm-fkey-cap')
      .attr('aria-hidden', 'true')
      .children(icon(h, row.glyph, S.ICON)),
  )
}

/* An action in a bank: a tall key with its glyph on top and its name
   printed on its face. */
const bankKey = <Msg>(
  row: Extract<Setting<Msg>, { kind: 'action' }>,
  h: H<Msg>,
): View.Content<Msg> => {
  const message = row.message
  const button = h.button
    .key(row.id)
    .attr('type', 'button')
    .disabled(message === null)
  return (message === null ? button : button.on('click', () => message)).children(
    h.span
      .class('qm-bank-glyph')
      .attr('aria-hidden', 'true')
      .children(icon(h, row.glyph, S.ICON), h.span.class('qm-bank-led').children()),
    h.span.children(row.label),
  )
}

const control = <Msg>(row: Setting<Msg>, h: H<Msg>): View.Content<Msg> => {
  switch (row.kind) {
    case 'level':
      return knob(row, h)
    case 'toggle':
      return rocker(row, h)
    case 'language':
      return presets(row, h)
    case 'action':
      return functionKey(row, h)
  }
}

/* Settings is one device: each section a module plate set into the rack,
   each setting a row on it. `after` adds a row under a setting, such as
   the room an agent joins under Agent access. */
export const settingsDevice = <Msg>(
  h: H<Msg>,
  sections: ReadonlyArray<SettingSection<Msg>>,
  after: (row: Setting<Msg>) => View.Input<Msg> = () => null,
): View.Content<Msg> =>
  h.div
    .key('panel')
    .class(S.PANEL)
    .attr('data-grid', '')
    .children(
      ...sections.map((part, index) =>
        h.section
          .key(part.id)
          .class(cx(S.MODULE, (part.id === 'language' || part.bank) && 'is-wide'))
          .attr('aria-labelledby', `module-${part.id}`)
          .style({ '--i': `${index}` })
          .children(
            h.h2.attr('id', `module-${part.id}`).class('qm-module-name').children(part.label),
            ...(part.bank
              ? [
                  h.div
                    .class(S.BANK)
                    .children(
                      ...part.rows.flatMap((row) =>
                        row.kind === 'action' ? [bankKey(row, h)] : [],
                      ),
                    ),
                ]
              : part.rows.flatMap((row) => [control(row, h), after(row)])),
          ),
      ),
    )
