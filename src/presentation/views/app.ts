import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Head from 'effect/ui/Head'
import * as Html from 'effect/ui/html/Html'
import * as HtmlHead from 'effect/ui/html/HtmlHead'
import * as HtmlServer from 'effect/ui/html/HtmlServer'
import { ToastProvider } from 'effect/ui/kit/Toast'
import * as Query from 'effect/ui/Query'
import * as Router from 'effect/ui/Router'
import * as UiSchema from 'effect/ui/UiSchema'
import { Loader2 } from 'lucide'

import { SessionWithUser } from '@/domain/types'
import { ApiClient } from '@/presentation/api/index.client'
import { PrivateLayout } from '@/presentation/views/components/layouts/private.layout'
import { PublicLayout } from '@/presentation/views/components/layouts/public.layout'
import { Icon } from '@/presentation/views/components/ui/icon'
import { Toaster } from '@/presentation/views/components/ui/toast'
import globalsCss from '@/presentation/views/globals.css?url'
import { IndexPage } from '@/presentation/views/pages/_index'
import { ForgotPasswordForm } from '@/presentation/views/pages/auth/forgot-password'
import { LoginForm } from '@/presentation/views/pages/auth/login'
import { RegisterForm } from '@/presentation/views/pages/auth/register'
import { ResetPasswordForm } from '@/presentation/views/pages/auth/reset-password'
import { VerifyForm } from '@/presentation/views/pages/auth/verify'
import { DashboardIndexPage } from '@/presentation/views/pages/dashboard/_index'
import {
  AppRoute,
  GuestRoute,
  PrivateRoute,
  PublicRoute,
} from '@/presentation/views/routes'

// ---------------------------------------------------------------------------
// The model and messages
// ---------------------------------------------------------------------------

const AppProps = Schema.Struct({
  route: AppRoute,
})

const AppModel = UiSchema.TaggedEnum({
  Loading: { route: AppRoute },
  Guest: { route: GuestRoute },
  LoggedOut: { route: PublicRoute },
  LoggedIn: {
    route: PrivateRoute,
    session: SessionWithUser.fields.user,
  },
})
type AppModel = typeof AppModel.Type

const AppMessage = UiSchema.TaggedEnum({
  ChangedRoute: { route: AppRoute },
  Authenticated: { session: SessionWithUser.fields.user },
  Unauthenticated: {},
})

// ---------------------------------------------------------------------------
// The route guard
// ---------------------------------------------------------------------------

const isGuestRoute = Schema.is(GuestRoute)
const isPublicRoute = Schema.is(PublicRoute)
const isPrivateRoute = Schema.is(PrivateRoute)

const guard = (
  route: AppRoute,
  session: Option.Option<SessionWithUser['user']>
): AppModel => {
  if (isGuestRoute(route)) return AppModel.Guest({ route })

  return Option.match(session, {
    onNone: () =>
      AppModel.LoggedOut({
        route: isPublicRoute(route) ? route : PublicRoute.Login(),
      }),

    onSome: (_session) =>
      AppModel.LoggedIn({
        route: isPrivateRoute(route) ? route : PrivateRoute.Dashboard(),
        session: _session,
      }),
  })
}

const redirected = (model: AppModel, route: AppRoute) =>
  model.route._tag !== route._tag

// ---------------------------------------------------------------------------
// The navigation
// ---------------------------------------------------------------------------

const AppNavigation = Router.navigable(AppRoute)

const redirectTo = (route: AppRoute) =>
  Router.replace(AppRoute, route).pipe(Command.asNoop)

// ---------------------------------------------------------------------------
// The session check
// ---------------------------------------------------------------------------

class CheckSession extends Command.Service<CheckSession>()(
  'presentation/views/CheckSession',
  { success: AppMessage }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return () =>
        apiClient.auth.whoami().pipe(
          Effect.match({
            onSuccess: ({ data }) =>
              AppMessage.Authenticated({ session: data }),
            onFailure: () => AppMessage.Unauthenticated(),
          })
        )
    })
  )
}

export class LoadSession extends Query.Service<LoadSession>()(
  'presentation/views/LoadSession',
  {
    success: SessionWithUser.fields.user,
    staleTime: '5 minutes',
    tags: [Query.Tag('session')],
  }
) {}

// ---------------------------------------------------------------------------
// The app component
// ---------------------------------------------------------------------------

const AppNoDeps = Html.component({
  name: 'presentation/views/App',
  props: AppProps,
  model: AppModel,
  message: AppMessage,
}).make({
  init: ($) =>
    $.set(AppModel.Loading({ route: $.props.route })).run(CheckSession.make()),

  update: {
    ChangedRoute: ($, { route }) => {
      if ($.model._tag === 'Loading') return AppModel.Loading({ route })

      const session =
        $.model._tag === 'LoggedIn'
          ? Option.some($.model.session)
          : Option.none()

      const next = guard(route, session)

      return redirected(next, route)
        ? $.set(next).run(redirectTo(next.route))
        : next
    },

    Authenticated: ($, { session }) => {
      const { route } = $.model

      if (isGuestRoute(route)) return AppModel.Guest({ route })

      const nextRoute = isPrivateRoute(route) ? route : PrivateRoute.Dashboard()
      const next = AppModel.LoggedIn({ route: nextRoute, session })

      return nextRoute._tag !== route._tag
        ? $.set(next).run(
            AppNavigation.Dashboard.replace().pipe(Command.asNoop)
          )
        : next
    },

    Unauthenticated: ($) => {
      const { route } = $.model

      if (isGuestRoute(route)) return AppModel.Guest({ route })

      const nextRoute = isPublicRoute(route) ? route : PublicRoute.Login()
      const next = AppModel.LoggedOut({ route: nextRoute })

      return nextRoute._tag !== route._tag
        ? $.set(next).run(AppNavigation.Login.replace().pipe(Command.asNoop))
        : next
    },
  },

  subscriptions: ({ model }) => [
    Router.subscription(AppRoute, model.route, (route) =>
      AppMessage.ChangedRoute({ route })
    ),
  ],

  // -------------------------------------------------------------------------
  // Document head
  // -------------------------------------------------------------------------

  head: ({ model }) => [
    HtmlHead.lang('en'),

    Head.title(
      model.route._tag === 'Index'
        ? `${import.meta.env.VITE_APP_NAME}`
        : `${model.route._tag.replace(
            /(?<lower>[a-z0-9])(?<upper>[A-Z])/gu,
            '$<lower> $<upper>'
          )} | ${import.meta.env.VITE_APP_NAME}`
    ),

    HtmlHead.link({
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com',
    }),

    HtmlHead.link({
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
    }),

    HtmlHead.link({
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Geist+Mono:ital,wght@0,100..900;1,100..900&family=Geist:ital,wght@0,100..900;1,100..900&display=swap',
    }),

    HtmlHead.link({
      rel: 'stylesheet',
      href: globalsCss,
    }),
  ],

  // -------------------------------------------------------------------------
  // View
  // -------------------------------------------------------------------------

  view: (h, model) =>
    ToastProvider(h, {
      view: (toastProvider) =>
        h.div.class('flex min-h-dvh flex-col font-sans antialiased').children(
          AppModel.match(model, {
            Loading: () =>
              h.main
                .class(
                  'flex min-h-[calc(100dvh-4rem)] flex-1 items-center justify-center'
                )
                .children(
                  Icon(h, Loader2, { className: 'size-8 animate-spin' })
                ),

            Guest: ({ route }) =>
              GuestRoute.match(route, {
                Index: (r) => IndexPage(h, { key: AppRoute.printPath(r) }),

                Verify: (r) =>
                  VerifyForm(h, {
                    key: AppRoute.printPath(r),
                    props: { route },
                  }),

                ResetPassword: (r) =>
                  ResetPasswordForm(h, {
                    key: AppRoute.printPath(r),
                    props: { route },
                    onEmit: {
                      ResetPasswordCompleted: () =>
                        AppMessage.ChangedRoute({ route: AppRoute.Login() }),
                    },
                  }),
              }),

            LoggedOut: ({ route }) =>
              PublicLayout(h, { route }).children(
                PublicRoute.match(route, {
                  Login: (r) =>
                    LoginForm(h, {
                      key: AppRoute.printPath(r),
                      onEmit: {
                        LoggedIn: ({ session }) =>
                          AppMessage.Authenticated({ session }),
                      },
                    }),

                  Register: (r) =>
                    RegisterForm(h, {
                      key: AppRoute.printPath(r),
                      onEmit: {
                        RegistedIn: () =>
                          AppMessage.ChangedRoute({ route: AppRoute.Login() }),
                      },
                    }),

                  ForgotPassword: (r) =>
                    ForgotPasswordForm(h, { key: AppRoute.printPath(r) }),
                })
              ),

            LoggedIn: ({ route, session }) =>
              PrivateLayout(h, { route, session }).children(
                PrivateRoute.match(route, {
                  Dashboard: (r) =>
                    DashboardIndexPage(h, {
                      key: AppRoute.printPath(r),
                      props: { session },
                      onEmit: {
                        LoggedOut: () => AppMessage.Unauthenticated(),
                      },
                    }),
                })
              ),
          }),

          // ---------------------------------------------------------------------
          // Footer
          // ---------------------------------------------------------------------

          h.footer
            .class('flex h-16 items-center justify-center border-t bg-card')
            .children(
              h.div
                .class('container')
                .children(
                  h.p.children(
                    `© ${new Date().getFullYear()} Yuurei Labs. All rights reserved.`
                  )
                )
            ),

          Toaster(h, toastProvider)
        ),
    }),
})

// ---------------------------------------------------------------------------
// The app with dependencies
// ---------------------------------------------------------------------------

export const App = Component.provide(AppNoDeps, CheckSession.layer)

// ---------------------------------------------------------------------------
// The HTML document
// ---------------------------------------------------------------------------

export function document(
  page: HtmlServer.Rendered<typeof App.model.Type>
): string {
  const clientEntry = import.meta.env.DEV
    ? '/src/presentation/views/app.client.ts'
    : '/client.js'

  return /* HTML */ `
    <!DOCTYPE html>
    <html ${page.htmlAttributes}>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        ${page.head}
      </head>
      <body id="root" ${page.bodyAttributes}>
        ${page.html}
        <script type="application/json" id="state">
          ${HtmlServer.serializeState(page.state)}
        </script>
        <script type="module" src="${clientEntry}"></script>
      </body>
    </html>
  `
}
