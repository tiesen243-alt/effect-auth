import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import { ToastProvider } from 'effect/ui/kit/Toast'
import * as UiSchema from 'effect/ui/UiSchema'
import { LogOut, ShieldCheck } from 'lucide'

import { SessionWithUser } from '@/domain/types'
import { ApiClient } from '@/presentation/api/index.client'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarPrimitive,
} from '@/presentation/views/components/ui/avatar'
import { Badge } from '@/presentation/views/components/ui/badge'
import { Button } from '@/presentation/views/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/presentation/views/components/ui/card'
import { Icon } from '@/presentation/views/components/ui/icon'
import { Typography } from '@/presentation/views/components/ui/typography'

const DashboardIndexMessage = UiSchema.TaggedEnum({
  Logout: {},

  SucceededLogout: {
    message: Schema.String,
  },
  FailedLogout: {
    message: Schema.String,
  },
})

export const DashboardIndexEvents = UiSchema.TaggedEnum({
  LoggedOut: {},
})

class Logout extends Command.Service<Logout>()(
  'presentation/views/pages/dashboard/Logout',
  { success: DashboardIndexMessage }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return () =>
        Effect.match(apiClient.auth.logout(), {
          onSuccess: ({ message }) =>
            DashboardIndexMessage.SucceededLogout({ message }),
          onFailure: ({ message }) =>
            DashboardIndexMessage.FailedLogout({ message }),
        })
    })
  )
}

const DashboardIndexPageNoDeps = Html.component({
  name: 'presentation/views/pages/DashboardIndexPage',

  model: Schema.Struct({
    session: Schema.optional(SessionWithUser.fields.user),
    loggingOut: Schema.Boolean,
    message: Schema.optional(Schema.String),
  }),

  props: Schema.Struct({
    session: SessionWithUser.fields.user,
  }),

  message: DashboardIndexMessage,
  events: DashboardIndexEvents,
}).make({
  init: ($) => ({
    session: $.props.session,
    loggingOut: false,
    error: undefined,
  }),

  update: {
    Logout: ($) =>
      $.model.loggingOut
        ? $.model
        : $.set({ loggingOut: true, message: undefined }).run(Logout.make()),

    SucceededLogout: ($, { message }) =>
      $.evolve({ loggingOut: false })
        .emit(DashboardIndexEvents.LoggedOut())
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: { id: 'logout-success', type: 'success', title: message },
        }),

    FailedLogout: ($, { message }) =>
      $.evolve({ loggingOut: false, message }).send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: { id: 'logout-failed', type: 'error', title: message },
      }),
  },

  view: (h, model) =>
    h.main
      .class('container flex flex-1 flex-col items-center justify-center py-12')
      .children(
        h.div.class('w-full max-w-lg flex flex-col gap-6').children(
          // Heading
          h.div.class('flex flex-col gap-2').children(
            Typography(h, {
              variant: 'h2',
              className: 'tracking-tight',
            }).children('Dashboard'),

            Typography(h, {
              className: 'text-muted-foreground',
            }).children('Manage your account and authentication.')
          ),

          // Account information
          Card(h).children(
            CardHeader(h).children(
              h.div.class('flex items-center gap-4').children(
                AvatarPrimitive(h, {
                  props: { src: model.session?.image ?? '' },
                  view: (avatar) =>
                    Avatar(h, avatar, { size: 'lg' }).children(
                      AvatarImage(h, avatar)?.attr(
                        'alt',
                        model.session?.username ?? ''
                      ),
                      AvatarFallback(h, avatar)?.children(
                        model.session?.username ?? ''
                      )
                    ),
                }),

                h.div.class('flex min-w-0 flex-1 flex-col gap-1').children(
                  CardTitle(h).children(model.session?.username ?? 'User'),

                  CardDescription(h).children(model.session?.email ?? '')
                ),

                Badge(h, { variant: 'secondary' }).children('Account')
              )
            ),

            CardContent(h).children(
              h.div.class('flex flex-col divide-y').children(
                h.div
                  .class('flex items-center justify-between gap-4 py-3')
                  .children(
                    Typography(h, {
                      variant: 'small',
                      className: 'text-muted-foreground',
                    }).children('User ID'),

                    Typography(h, {
                      variant: 'small',
                      className: 'max-w-[65%] truncate font-medium',
                    }).children(model.session?.id ?? '-')
                  ),

                h.div
                  .class('flex items-center justify-between gap-4 py-3')
                  .children(
                    Typography(h, {
                      variant: 'small',
                      className: 'text-muted-foreground',
                    }).children('Role'),

                    Typography(h, {
                      variant: 'small',
                      className: 'font-medium capitalize',
                    }).children(model.session?.role ?? '-')
                  )
              )
            ),

            CardFooter(h).children(
              h.div.class('flex w-full flex-col gap-3').children(
                Button(h, {
                  variant: 'destructive',
                  className: 'w-full',
                  props: {
                    disabled: model.loggingOut,
                  },
                  onPress: DashboardIndexMessage.Logout(),
                }).children(
                  Icon(h, LogOut, { className: 'size-4' }),
                  model.loggingOut ? 'Logging out...' : 'Logout'
                ),

                Typography(h)
                  .class('text-center text-sm text-destructive')
                  .children(model.message ?? '')
              )
            )
          ),

          // Security information
          h.div.class('flex items-center justify-center gap-2').children(
            Icon(h, ShieldCheck, {
              className: 'size-4 text-muted-foreground',
            }),

            Typography(h, {
              variant: 'small',
              className: 'text-muted-foreground',
            }).children('Your account is protected by secure authentication.')
          )
        )
      ),
})

export const DashboardIndexPage = Component.provide(
  DashboardIndexPageNoDeps,
  Logout.layer
)
