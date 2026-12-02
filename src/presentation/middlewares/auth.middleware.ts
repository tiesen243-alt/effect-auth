import type { Signature } from 'effect/crypto/Signature'

import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as HttpApiMiddleware from 'effect/http-api/HttpApiMiddleware'
import * as HttpApiSecurity from 'effect/http-api/HttpApiSecurity'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'

import type { UserId, UserRole } from '@/domain/user.entity'

import { AuthService } from '@/application/ports/auth.service'
import { Unauthorized } from '@/domain/auth.error'

export class CurrentUser extends Context.Service<
  CurrentUser,
  { userId: UserId; userRole: UserRole }
>()('presentation/middlewares/CurrentUser') {}

export class AuthMiddleware extends HttpApiMiddleware.Service<
  AuthMiddleware,
  {
    // Middleware can provide services to other middleware and endpoints, which is
    // useful for things like authentication, where you want to inject the current
    // user into the context for other endpoints to consume.
    provides: CurrentUser

    // If your middleware requires dependencies from other middleware, you can
    // specify those as well.
    requires: Signature
  }
>()('presentation/middlewares/AuthMiddleware', {
  // This middleware requires clients to also provide an implementation, to
  // inject a api key
  requiredForClient: true,

  // Middleware can optionally define security schemes, which are used to
  // generate OpenAPI docs and decode credientials from incoming requests for
  // you.
  security: { bearer: HttpApiSecurity.bearer },

  // Middlware can specify errors that it may raise
  error: Unauthorized,
}) {
  public static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const authService = yield* AuthService

      return AuthMiddleware.of({
        bearer: Effect.fn(function* (httpEffect, { credential }) {
          const token = Redacted.value(credential)
          const claims = yield* authService.verifyAccessToken(token)

          return yield* Effect.provideService(httpEffect, CurrentUser, claims)
        }),
      })
    })
  )
}
