import { cn } from 'cn'
import * as SeparatorPrimitive from 'effect/ui/kit/Separator'

function Separator<Msg, R = never>(
  h: { readonly div: SeparatorPrimitive.SeparatorElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: SeparatorPrimitive.SeparatorElement<Msg, R> | undefined
    readonly props?: SeparatorPrimitive.SeparatorProps | undefined
    readonly className?: string
  } = {}
) {
  return SeparatorPrimitive.Separator(h, options)
    .class(
      cn(
        'shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch',
        className
      )
    )
    .attr('data-slot', 'separator')
}

export { Separator }
