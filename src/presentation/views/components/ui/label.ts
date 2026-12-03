import type * as Html from 'effect/ui/html/Html'

import { cn } from 'cn'

type LabelElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'label'>,
  HTMLLabelElement,
  'label'
>

function Label<Msg, R = never>(
  h: { readonly label: LabelElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: LabelElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: LabelElement<Msg, R> = options.element ?? h.label

  return element
    .forward((node) =>
      node.class(
        cn(
          'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
          className
        )
      )
    )
    .attr('data-slot', 'label')
}

export type { LabelElement }
export { Label }
