import type * as Html from 'effect/ui/html/Html'

import * as Route from 'effect/ui/Route'

import { IndexPage } from '@/presentation/views/pages/_index'
import { AboutPage } from '@/presentation/views/pages/about'
import { LoginForm } from '@/presentation/views/pages/auth/login'

export const AppRoute = Route.union({
  Index: Route.make('/'),
  About: Route.make('/about'),

  Login: Route.make('/auth/login'),
})
export type AppRoute = typeof AppRoute.Type

export const AppTitle = (route: AppRoute) =>
  AppRoute.match(route, {
    Index: () => import.meta.env.VITE_APP_NAME ?? '',
    About: () => `About | ${import.meta.env.VITE_APP_NAME}`,

    Login: () => `Login | ${import.meta.env.VITE_APP_NAME}`,
  })

export const AppRouter = <Msg>(h: Html.H<Msg>, route: AppRoute) =>
  AppRoute.match(route, {
    Index: (r) => IndexPage(h, { key: AppRoute.printPath(r) }),
    About: (r) => AboutPage(h, { key: AppRoute.printPath(r) }),

    Login: (r) => LoginForm(h, { key: AppRoute.printPath(r) }),
  })
