import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { RevokeSessionDto } from '@/application/dtos/session/revoke-session.dto'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { SessionNotFound } from '@/domain/errors/session.error'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'

export class RevokeSessionUseCase extends Context.Service<
  RevokeSessionUseCase,
  {
    readonly execute: (
      input: RevokeSessionDto.Input
    ) => Effect.Effect<RevokeSessionDto.Output, SessionNotFound, CurrentUser>
  }
>()('application/use-cases/auth/RevokeSessionUseCase', {
  make: Effect.gen(function* () {
    const sessionRepository = yield* SessionRepository

    return {
      execute: Effect.fn(function* (input) {
        const { userId } = yield* CurrentUser
        const { id } = input

        const [session] = yield* sessionRepository.findMany({
          where: { id: { eq: id }, userId: { eq: userId } },
          limit: 1,
        })
        if (!session) return yield* Effect.fail(new SessionNotFound())

        yield* sessionRepository.delete(session)

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
