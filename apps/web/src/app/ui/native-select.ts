import type { View } from 'effect/ui'
import type { H } from 'effect/ui/html/Html'
import { css, cx } from '@quorum/styled-system/css'
import { ChevronDown } from 'lucide'
import { icon } from './icon.ts'

type Content<Msg> = View.Content<Msg>
type Child<Msg> = View.Input<Msg>

const FIELD_WRAPPER = css({
  display: 'flex',
  width: '100%',
  flexDirection: 'column',
  gap: '1.5',
})

const WRAPPER = css({
  '&:has(select[aria-disabled="true"])': { opacity: 0.5 },
  '&:has(select[data-disabled])': { opacity: 0.5 },
  position: 'relative',
  width: 'fit-content',
  '&:has(select:disabled)': { opacity: 0.5 },
})

const SELECT = css({
  backgroundColor: 'well',
  boxShadow: 'well',
  borderColor: 'transparent',
  '&::placeholder': { color: 'mutedForeground' },
  '&::selection': { backgroundColor: 'primary', color: 'primaryForeground' },
  _focusVisible: {
    borderColor: 'ring',
    boxShadow: 'focusWell',
  },
  '&[aria-invalid="true"]': {
    borderColor: 'destructive',
    boxShadow:
      'var(--elev-well), 0 0 0 3px color-mix(in oklab, var(--destructive) 20%, transparent)',
  },
  _dark: {
    '&[aria-invalid="true"]': {
      borderColor: 'color-mix(in oklab, var(--destructive) 50%, transparent)',
      boxShadow:
        'var(--elev-well), 0 0 0 3px color-mix(in oklab, var(--destructive) 40%, transparent)',
    },
  },
  height: '7',
  width: '100%',
  minWidth: '0',
  appearance: 'none',
  borderRadius: 'md',
  borderWidth: '1px',
  borderStyle: 'solid',
  paddingBlock: '0.5',
  paddingRight: '8',
  paddingLeft: '2.5',
  lineHeight: 'fine',
  transitionProperty: 'color, background-color, border-color, text-decoration-color, fill, stroke',
  transitionTimingFunction: 'default',
  transitionDuration: 'fast',
  userSelect: 'none',
  '&[aria-disabled="true"], &[data-disabled]': {
    pointerEvents: 'none',
    cursor: 'not-allowed',
  },
  outlineStyle: 'none',
  '&:disabled': {
    pointerEvents: 'none',
    cursor: 'not-allowed',
  },
})

const ICON = css({
  color: 'mutedForeground',
  top: '50%',
  right: '2.5',
  width: '4',
  height: '4',
  translate: '0 -50%',
  pointerEvents: 'none',
  position: 'absolute',
  userSelect: 'none',
})

const OPTION = css({
  backgroundColor: 'Canvas',
  color: 'CanvasText',
})

export const nativeSelect = <Msg>(
  h: H<Msg>,
  config: Readonly<{
    id: string
    label: string
    labelClass: string
    className: string
    wrapperClass: string
    value: string
    isDisabled?: boolean
    onChange: (value: string) => Msg
    options: ReadonlyArray<Child<Msg>>
  }>,
): Content<Msg> => {
  const select = h.select
    .attr('id', config.id)
    .attr('disabled', config.isDisabled ? '' : undefined)
    .attr('data-disabled', config.isDisabled ? '' : undefined)
    .value(config.value)
    .attr('data-slot', 'native-select')
    .class(cx(SELECT, config.className))
  const wired = config.isDisabled
    ? select
    : select.on('change', ({ value }) => config.onChange(value))
  return h.div.class(cx(FIELD_WRAPPER, config.wrapperClass)).children(
    h.label.attr('for', config.id).class(config.labelClass).children(config.label),
    h.div
      .attr('data-slot', 'native-select-wrapper')
      .class(WRAPPER)
      .children(
        wired.children(...config.options),
        h.span
          .attr('data-slot', 'native-select-icon')
          .class(ICON)
          .attr('aria-hidden', 'true')
          .children(icon(h, ChevronDown, css({ width: '4', height: '4' }))),
      ),
  )
}

export const nativeSelectOption = <Msg>(
  h: H<Msg>,
  config: Readonly<{ value: string; label: string }>,
): Content<Msg> =>
  h.option
    .attr('value', config.value)
    .attr('data-slot', 'native-select-option')
    .class(OPTION)
    .children(config.label)

export const nativeSelectOptGroup = <Msg>(
  h: H<Msg>,
  config: Readonly<{ label: string }>,
  children: ReadonlyArray<Child<Msg>>,
): Content<Msg> =>
  h.optgroup
    .attr('data-slot', 'native-select-optgroup')
    .class(OPTION)
    .attr('label', config.label)
    .children(...children)
