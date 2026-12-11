import type { H } from 'effect/ui/html/Html'
import { logoOf, type LogoId } from '../../game/logos.ts'

const GLYPH = 'translate(4.5 4.5) scale(0.625)'

/* A company mark, built like an app icon: a glossy tile in the logo's hue,
   lit from above, with its glyph in white, embossed by a soft shadow. The
   glyph is drawn on the 24-unit grid and shrunk to leave a margin. */
export const companyMark = <Msg>(logo: LogoId, className: string, h: H<Msg>) => {
  const { hue, paths } = logoOf(logo)
  const glyph = (fill: string, shift: string) =>
    paths.map((d) =>
      h.path
        .attr('d', d)
        .attr('fill', fill)
        .attr('fill-rule', 'evenodd')
        .attr('transform', `${shift}${GLYPH}`)
        .children(),
    )
  return h.svg
    .attr('viewBox', '0 0 24 24')
    .attr('aria-hidden', 'true')
    .class(className)
    .style({
      borderRadius: '23%',
      background: [
        'radial-gradient(130% 75% at 50% -8%, oklch(1 0 0 / 0.42), oklch(1 0 0 / 0.08) 55%, transparent 56%)',
        `linear-gradient(180deg, oklch(0.74 0.14 ${hue}), oklch(0.5 0.16 ${hue}))`,
      ].join(', '),
      boxShadow: [
        'inset 0 1px 0 oklch(1 0 0 / 0.45)',
        'inset 0 0 0 1px oklch(1 0 0 / 0.14)',
        `inset 0 -2px 3px oklch(0.3 0.12 ${hue} / 0.35)`,
        `0 1px 2px oklch(0.25 0.05 ${hue} / 0.3)`,
        `0 6px 14px -6px oklch(0.3 0.1 ${hue} / 0.55)`,
      ].join(', '),
    })
    .children(...glyph(`oklch(0.3 0.12 ${hue} / 0.35)`, 'translate(0 0.6) '), ...glyph('white', ''))
}
