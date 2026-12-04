import type { VariantProps } from 'class-variance-authority'
import type * as Html from 'effect/ui/html/Html'

import { cva } from 'class-variance-authority'
import { cn } from 'cn'

type BadgeElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'span'>,
  HTMLSpanElement,
  'span'
>

const badgeVariants = cva(
  'group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a]:hover:bg-primary/80',
        secondary:
          'bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80',
        destructive:
          'bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20',
        outline:
          'border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground',
        ghost:
          'hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-5 px-2 py-0.5 text-xs [&>svg]:size-3!',
        md: 'h-6 px-2.5 py-1 text-sm [&>svg]:size-3.5!',
        lg: 'h-7 px-3 py-1 text-sm [&>svg]:size-4!',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
    },
  }
)

function Badge<Msg, R = never>(
  h: { readonly span: BadgeElement<Msg> },
  {
    variant = 'default',
    size = 'sm',
    className = '',
    ...options
  }: {
    readonly element?: BadgeElement<Msg, R> | undefined
    readonly className?: string
  } & VariantProps<typeof badgeVariants>
): BadgeElement<Msg, R> {
  const element: BadgeElement<Msg, R> = options.element ?? h.span

  return element
    .forward((node) =>
      node.class(cn(badgeVariants({ variant, size, className })))
    )
    .attr('data-slot', 'badge')
}

export { Badge, badgeVariants }
