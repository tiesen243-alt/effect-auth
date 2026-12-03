import type { Signature } from 'effect/crypto/Signature'
import type { HttpServerResponse } from 'effect/http/HttpServerResponse'
import type { unhandled } from 'effect/Types'

import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as HttpApiMiddleware from 'effect/http-api/HttpApiMiddleware'
import * as HttpApiSecurity from 'effect/http-api/HttpApiSecurity'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'

import type { UserId, UserRole } from '@/domain/entities/user.entity'

import { AuthService } from '@/application/ports/services/auth.service'
import { Unauthorized } from '@/domain/errors/auth.error'
import { ACCESS_TOKEN_COOKIE } from '@/shared/constants'

export class CurrentUser extends Context.Service<
  CurrentUser,
  { userId: UserId; userRole: UserRole }
>()('presentation/middlewares/CurrentUser') {}

export class AuthMiddleware extends HttpApiMiddleware.Service<
  AuthMiddleware,
  {
    provides: CurrentUser
    requires: Signature
  }
>()('presentation/middlewares/AuthMiddleware', {
  requiredForClient: true,
  security: {
    bearer: HttpApiSecurity.bearer,
    token: HttpApiSecurity.apiKey({ key: ACCESS_TOKEN_COOKIE, in: 'cookie' }),
  },

  error: Unauthorized,
}) {
  public static readonly layer = Layer.effect(
    this,
    Effect.gen(function* () {
      const authService = yield* AuthService

      const handler = Effect.fn(function* (
        httpEffect: Effect.Effect<HttpServerResponse, unhandled, CurrentUser>,
        { credential }: { credential: Redacted.Redacted }
      ) {
        const token = Redacted.value(credential)
        const claims = yield* authService.verifyAccessToken(token)

        return yield* Effect.provideService(httpEffect, CurrentUser, claims)
      })

      return AuthMiddleware.of({
        bearer: handler,
        token: handler,
      })
    })
  )
}
