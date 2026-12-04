import * as Schema from 'effect/Schema'
import * as Route from 'effect/ui/Route'

export const AppRoute = Route.union({
  Index: Route.make('/'),
  About: Route.make('/about'),

  Login: Route.make('/auth/login'),
  Verify: Route.make('/auth/verify', {
    search: {
      token: Schema.String,
    },
  }),
})
export type AppRoute = typeof AppRoute.Type
