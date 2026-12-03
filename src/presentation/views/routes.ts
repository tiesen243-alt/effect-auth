import * as Route from 'effect/ui/Route'

export const AppRoute = Route.union({
  Index: Route.make('/'),
  About: Route.make('/about'),
})
export type AppRoute = typeof AppRoute.Type

export const AppTitle = (route: AppRoute) =>
  AppRoute.match(route, {
    Index: () => import.meta.env.VITE_APP_NAME ?? '',
    About: () => `About | ${import.meta.env.VITE_APP_NAME}`,
  })
