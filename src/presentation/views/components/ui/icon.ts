import type { HelperBase } from 'effect/ui/View'
import type { IconNode } from 'lucide'

import { cn } from 'cn'

interface IconOptions {
  size?: number
  strokeWidth?: number
  className?: string
}

export const Icon = <Msg, R = never>(
  h: { readonly el: HelperBase<Msg, R>['el'] },
  icon: IconNode,
  { size = 16, strokeWidth = 2, className = '' }: IconOptions = {}
) => {
  const children = icon.map(([tag, attributes]) => {
    const attrs = Object.fromEntries(
      Object.entries(attributes).map(([key, value]) => [key, String(value)])
    )

    switch (tag) {
      case 'path':
        return h.el('path').attrs(attrs)
      case 'circle':
        return h.el('circle').attrs(attrs)
      case 'line':
        return h.el('line').attrs(attrs)
      case 'polyline':
        return h.el('polyline').attrs(attrs)
      case 'rect':
        return h.el('rect').attrs(attrs)
      case 'ellipse':
        return h.el('ellipse').attrs(attrs)
      case 'polygon':
        return h.el('polygon').attrs(attrs)
      default:
        return undefined
    }
  })

  return h
    .el('svg')
    .attrs({
      xmlns: 'http://www.w3.org/2000/svg',
      width: String(size),
      height: String(size),
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': String(strokeWidth),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .attr('class', cn('shrink-0', className))
    .children(children)
}
