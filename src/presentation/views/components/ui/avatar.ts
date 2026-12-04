import type * as Component from 'effect/ui/Component'
import type * as Html from 'effect/ui/html/Html'

import { cn } from 'cn'
import { Avatar as AvatarPrimitive } from 'effect/ui/kit/Avatar'

type AvatarParts = Component.Headless.Parts<typeof AvatarPrimitive>

type AvatarSpanElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'span'>,
  HTMLSpanElement,
  'span'
>

function Avatar<Msg, R = never>(
  h: { readonly span: AvatarSpanElement<Msg> },
  avatar: AvatarParts,
  {
    size = 'default',
    className = '',
    ...options
  }: {
    readonly element?: AvatarSpanElement<Msg, R> | undefined
    readonly size?: 'default' | 'sm' | 'lg'
    readonly className?: string
  } = {}
) {
  const element: AvatarSpanElement<Msg, R> = options.element ?? h.span

  return avatar.root(
    element.forward((node) =>
      node

        .class(
          cn(
            'group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten',
            className
          )
        )
        .attr('data-size', size)
        .attr('data-slot', 'avatar')
    )
  )
}

type AvatarImageElement<Msg, R = never> = Html.VoidElement<
  Msg,
  R,
  Html.EventsOf<'img'>,
  HTMLImageElement,
  'img'
>

function AvatarImage<Msg, R = never>(
  h: { readonly img: AvatarImageElement<Msg> },
  avatar: AvatarParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: AvatarImageElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: AvatarImageElement<Msg, R> = options.element ?? h.img

  return avatar.image(
    element.forward((node) =>
      node
        .class(
          cn('aspect-square size-full rounded-full object-cover', className)
        )
        .attr('data-slot', 'avatar-image')
    )
  )
}

function AvatarFallback<Msg, R = never>(
  h: { readonly span: AvatarSpanElement<Msg> },
  avatar: AvatarParts,
  {
    className = '',
    ...options
  }: {
    readonly element?: AvatarSpanElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: AvatarSpanElement<Msg, R> = options.element ?? h.span

  return avatar.fallback(
    element.forward((node) =>
      node
        .class(
          cn(
            'flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs',
            className
          )
        )
        .attr('data-slot', 'avatar-fallback')
    )
  )
}

function AvatarBadge<Msg, R = never>(
  h: { readonly span: AvatarSpanElement<Msg, R> },
  {
    className = '',
    ...options
  }: {
    readonly element?: AvatarSpanElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: AvatarSpanElement<Msg, R> = options.element ?? h.span

  return element.forward((node) =>
    node
      .class(
        cn(
          'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none',
          'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
          'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
          'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
          className
        )
      )
      .attr('data-slot', 'avatar-badge')
  )
}

type AvatarGroupElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'div'>,
  HTMLDivElement,
  'div'
>

function AvatarGroup<Msg, R = never>(
  h: { readonly div: AvatarGroupElement<Msg, R> },
  {
    className = '',
    ...options
  }: {
    readonly element?: AvatarGroupElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: AvatarGroupElement<Msg, R> = options.element ?? h.div

  return element.forward((node) =>
    node
      .class(
        cn(
          'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
          className
        )
      )
      .attr('data-slot', 'avatar-group')
  )
}

function AvatarGroupCount<Msg, R = never>(
  h: { readonly div: AvatarGroupElement<Msg, R> },
  {
    className = '',
    ...options
  }: {
    readonly element?: AvatarGroupElement<Msg, R> | undefined
    readonly className?: string
  } = {}
) {
  const element: AvatarGroupElement<Msg, R> = options.element ?? h.div

  return element.forward((node) =>
    node
      .class(
        cn(
          'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
          className
        )
      )
      .attr('data-slot', 'avatar-group-count')
  )
}

export {
  AvatarPrimitive,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
