import type { H } from 'effect/ui/html/Html'
import { css } from '@quorum/styled-system/css'

export const ring = <Msg>(h: H<Msg>, share: number, className: string) => {
  const radius = 6
  const length = 2 * Math.PI * radius
  return h.svg
    .attr('aria-hidden', 'true')
    .class(className)
    .attr('xmlns', 'http://www.w3.org/2000/svg')
    .attr('viewBox', '0 0 16 16')
    .attr('fill', 'none')
    .children(
      h.circle
        .attr('cx', '8')
        .attr('cy', '8')
        .attr('r', String(radius))
        .attr('stroke', 'currentColor')
        .attr('stroke-width', '2')
        .attr('opacity', '0.2')
        .children(),
      h.circle
        .attr('cx', '8')
        .attr('cy', '8')
        .attr('r', String(radius))
        .attr('stroke', 'currentColor')
        .attr('stroke-width', '2')
        .attr('stroke-linecap', 'round')
        .attr('stroke-dasharray', `${length}`)
        .attr('stroke-dashoffset', `${length * (1 - Math.max(0, Math.min(1, share)))}`)
        .attr('transform', 'rotate(-90 8 8)')
        .class(
          css({
            transitionProperty: 'stroke-dashoffset',
            transitionDuration: 'normal',
            transitionTimingFunction: 'out',
          }),
        )
        .children(),
    )
}
