import * as Schema from 'effect/Schema'
import * as Route from 'effect/ui/Route'

export const AppRoute = Route.union({
  Index: Route.make('/'),

  // Public routes
  Login: Route.make('/auth/login'),
  Verify: Route.make('/auth/verify', {
    search: { token: Schema.String },
  }),
  ForgotPassword: Route.make('/auth/forgot-password'),
  ResetPassword: Route.make('/auth/reset-password', {
    search: { token: Schema.String },
  }),

  // Private routes
  Dashboard: Route.make('/dashboard'),
  Account: Route.make('/dashboard/account'),
})
export type AppRoute = typeof AppRoute.Type

export const PublicRoute = AppRoute.subset([
  'Index',
  'Login',
  'Verify',
  'ForgotPassword',
  'ResetPassword',
])
export type PublicRoute = typeof PublicRoute.Type

export const PrivateRoute = AppRoute.subset(['Dashboard', 'Account'])
export type PrivateRoute = typeof PrivateRoute.Type
