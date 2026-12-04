import type * as Html from 'effect/ui/html/Html'

import { cn } from 'cn'

import type { GuestRoute, PublicRoute } from '@/presentation/views/routes'

import { Typography } from '@/presentation/views/components/ui/typography'

export const PublicLayout = <M>(
  h: Html.H<M>,
  _options: { readonly route: GuestRoute | PublicRoute }
) =>
  h.div
    .class(cn('w-full max-w-2xl rounded-md p-4 md:border md:bg-card'))
    .forward((main) =>
      h.main
        .class(
          cn(
            'flex min-h-[calc(100dvh-4rem)] flex-1 flex-col items-center justify-center gap-4'
          )
        )
        .children(
          h.div.children(
            Typography(h, { variant: 'h1' }).children(
              import.meta.env.VITE_APP_NAME
            )
          ),
          main
        )
    )
