import type * as Html from 'effect/ui/html/Html'

import { cn } from 'cn'

type CardElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'div'>,
  HTMLDivElement,
  'div'
>

function Card<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    size = 'default',
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly size?: 'default' | 'sm'
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl',
          className
        )
      )
    )
    .attr('data-size', size)
    .attr('data-slot', 'card')
}

function CardHeader<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)',
          className
        )
      )
    )
    .attr('data-slot', 'card-header')
}

function CardTitle<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm',
          className
        )
      )
    )
    .attr('data-slot', 'card-title')
}

function CardDescription<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(cn('text-sm text-muted-foreground', className))
    )
    .attr('data-slot', 'card-description')
}

function CardAction<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'col-start-2 row-span-2 row-start-1 self-start justify-self-end',
          className
        )
      )
    )
    .attr('data-slot', 'card-action')
}

function CardContent<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) => node.class(cn('px-(--card-spacing)', className)))
    .attr('data-slot', 'card-content')
}

function CardFooter<Msg, R = never>(
  h: { readonly div: CardElement<Msg> },
  {
    className = '',
    ...options
  }: {
    readonly element?: CardElement<Msg, R> | undefined
    readonly className?: string
  } = {}
): CardElement<Msg, R> {
  const element: CardElement<Msg, R> = options.element ?? h.div

  return element
    .forward((node) =>
      node.class(
        cn(
          'flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)',
          className
        )
      )
    )
    .attr('data-slot', 'card-footer')
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
