import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { RevokeAllSessionDto } from '@/application/dtos/session/revoke-all-session.dto'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'

export class RevokeAllSessionUseCase extends Context.Service<
  RevokeAllSessionUseCase,
  {
    readonly execute: (
      input: RevokeAllSessionDto.Input
    ) => Effect.Effect<RevokeAllSessionDto.Output, never, CurrentUser>
  }
>()('application/use-cases/auth/RevokeAllSessionUseCase', {
  make: Effect.gen(function* () {
    const sessionRepository = yield* SessionRepository

    return {
      execute: Effect.fn(function* () {
        const { userId } = yield* CurrentUser

        const sessions = yield* sessionRepository.findMany({
          where: { userId: { eq: userId } },
        })
        if (sessions.length === 0) return null

        yield* sessionRepository.delete(sessions)

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
