import type { H } from 'effect/ui/html/Html'
import { cx } from '@quorum/styled-system/css'
import { kbdClass } from '@quorum/ui/primitives/kbd'

export const kbd = <Msg>(h: H<Msg>, label: string, className?: string) =>
  h.kbd.attr('data-slot', 'kbd').class(cx(kbdClass, className)).children(label)
