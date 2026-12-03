import type { VariantProps } from 'class-variance-authority'
import type * as Html from 'effect/ui/html/Html'

import { cva } from 'class-variance-authority'
import { cn } from 'cn'

type TypographyElement<Msg, R = never> = Html.Element<
  Msg,
  R,
  Html.EventsOf<'p'>,
  HTMLParagraphElement,
  'p'
>

const typographyVariants = cva('text-base font-normal', {
  variants: {
    variant: {
      h1: 'scroll-m-20 text-4xl font-extrabold tracking-tight text-balance',
      h2: 'scroll-m-20 text-2xl font-bold tracking-tight text-balance',
      h3: 'scroll-m-20 text-xl font-semibold tracking-tight text-balance',
      h4: 'scroll-m-20 text-lg font-semibold tracking-tight text-balance',
      p: 'leading-7 text-pretty',
      small: 'block text-sm leading-none font-medium tracking-wide',
      ul: 'ml-6 list-disc text-base [&>li]:mt-2 [&>li]:first:mt-0',
      ol: 'ml-6 list-decimal text-base [&>li]:mt-2 [&>li]:first:mt-0',
      blockquote:
        'inline-block border-l-2 pl-6 italic before:content-["“"] after:content-["”"]',
      code: 'relative w-fit rounded-sm border border-accent bg-accent/40 px-[0.3rem] py-[0.2rem] font-mono text-sm font-medium text-accent-foreground',
      caption:
        'mt-1 block text-center text-sm tracking-wide text-muted-foreground',
    },
  },
  defaultVariants: {
    variant: 'p',
  },
})

function Typography<Msg, R = never>(
  h: Html.H<Msg>,
  {
    variant = 'p',
    className = '',
    as,
    ...options
  }: {
    readonly element?: TypographyElement<Msg, R> | undefined
    readonly className?: string
    readonly as?: keyof Html.H<Msg>
  } & VariantProps<typeof typographyVariants> = {}
): TypographyElement<Msg, R> {
  let element = h[variant ?? 'p'] as TypographyElement<Msg, R>
  if (as) element = h[as] as TypographyElement<Msg, R>
  else if (options.element) ({ element } = options)

  return element
    .forward((node) =>
      node.class(cn(typographyVariants({ variant, className })))
    )
    .attr('data-slot', 'typography')
}

export { Typography, typographyVariants }
