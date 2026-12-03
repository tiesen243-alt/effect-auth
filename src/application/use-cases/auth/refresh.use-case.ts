import type { Digest } from 'effect/crypto/Digest'
import type { Signature } from 'effect/crypto/Signature'

import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as HttpServerRequest from 'effect/http/HttpServerRequest'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'

import type { RefreshDto } from '@/application/dtos/auth/refresh.dto'

import { AuthService } from '@/application/ports/services/auth.service'
import { Unauthorized } from '@/domain/errors/auth.error'
import { REFRESH_TOKEN_COOKIE } from '@/shared/constants'

export class RefreshUseCase extends Context.Service<
  RefreshUseCase,
  {
    readonly execute: (
      input: RefreshDto.Input
    ) => Effect.Effect<
      RefreshDto.Output,
      Unauthorized,
      Digest | Signature | HttpServerRequest.HttpServerRequest
    >
  }
>()('application/use-cases/auth/RefreshUseCase', {
  make: Effect.gen(function* () {
    const authService = yield* AuthService

    return {
      execute: Effect.fn(function* () {
        const { authorization } = yield* HttpServerRequest.schemaHeaders(
          Schema.Struct({
            authorization: Schema.optional(Schema.String),
          })
        ).pipe(Effect.orDie)

        const cookies = yield* HttpServerRequest.schemaCookies(
          Schema.Struct({
            [REFRESH_TOKEN_COOKIE]: Schema.optional(Schema.String),
          })
        ).pipe(Effect.orDie)

        const token = cookies[REFRESH_TOKEN_COOKIE] ?? authorization ?? ''
        if (!token) return yield* Effect.fail(new Unauthorized())

        const { user, expiresAt } = yield* authService.verifyRefreshToken(token)
        const accessToken = yield* authService.createAccessToken({
          userId: user.id,
          userRole: user.role,
        })

        return {
          accessToken,
          refreshToken: token,
          expiresAt,
        } satisfies RefreshDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
