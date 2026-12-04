import type { Html } from 'effect/ui/html'
import type { Menu } from 'lucide'

import { cn } from 'cn'

type LucideIconNode = typeof Menu

interface IconOptions {
  size?: number
  strokeWidth?: number
  className?: string
}

export const Icon = <Msg>(
  h: Html.H<Msg>,
  icon: LucideIconNode,
  { size = 16, strokeWidth = 2, className = '' }: IconOptions = {}
) => {
  const children = icon.map(([tag, attributes]) => {
    const attrs = Object.fromEntries(
      Object.entries(attributes).map(([key, value]) => [key, String(value)])
    )

    switch (tag) {
      case 'path':
        return h.path.attrs(attrs)
      case 'circle':
        return h.circle.attrs(attrs)
      case 'line':
        return h.line.attrs(attrs)
      case 'polyline':
        return h.polyline.attrs(attrs)
      case 'rect':
        return h.rect.attrs(attrs)
      case 'ellipse':
        return h.ellipse.attrs(attrs)
      case 'polygon':
        return h.polygon.attrs(attrs)
      default:
        return undefined
    }
  })

  return h.svg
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
    .class(cn('shrink-0', className))
    .children(children)
}
