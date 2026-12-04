import { cache } from 'cloudflare:workers'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as HttpServerRequest from 'effect/http/HttpServerRequest'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'

import type { LogoutDto } from '@/application/dtos/auth/logout.dto'
import type { SessionId } from '@/domain/entities/session.entity'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { Unauthorized } from '@/domain/errors/auth.error'
import { REFRESH_TOKEN_COOKIE } from '@/shared/constants'

export class LogoutUseCase extends Context.Service<
  LogoutUseCase,
  {
    readonly execute: (
      input: LogoutDto.Input
    ) => Effect.Effect<
      LogoutDto.Output,
      Unauthorized,
      HttpServerRequest.HttpServerRequest
    >
  }
>()('application/use-cases/auth/LogoutUseCase', {
  make: Effect.gen(function* () {
    const sessionRepository = yield* SessionRepository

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

        const parts = token.split('.') as [SessionId, string] | []
        if (parts.length !== 2) return yield* Effect.fail(new Unauthorized())

        yield* sessionRepository.deleteById(parts[0])
        yield* Effect.tryPromise(() =>
          cache.purge({ pathPrefixes: ['/api/auth/whoami'] })
        ).pipe(Effect.orElseSucceed(() => null))

        return null satisfies LogoutDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
