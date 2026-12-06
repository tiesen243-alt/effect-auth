import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { GetSessionDto } from '@/application/dtos/session/get-session.dto'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { SessionNotFound } from '@/domain/errors/session.error'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'

export class GetSessionUseCase extends Context.Service<
  GetSessionUseCase,
  {
    readonly execute: (
      input: GetSessionDto.Input
    ) => Effect.Effect<GetSessionDto.Output, SessionNotFound, CurrentUser>
  }
>()('application/use-cases/auth/GetSessionUseCase', {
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

        return session
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
