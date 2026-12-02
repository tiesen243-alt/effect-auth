import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { WhoamiDto } from '@/application/dtos/whoami.dto'

import { UserRepository } from '@/application/ports/user.repository'
import { Unauthorized } from '@/domain/auth.error'
import { CurrentUser } from '@/presentation/middlewares/auth.middleware'

export class WhoamiUseCase extends Context.Service<
  WhoamiUseCase,
  {
    readonly execute: () => Effect.Effect<
      WhoamiDto.Output,
      Unauthorized,
      CurrentUser
    >
  }
>()('application/use-cases/WhoamiUseCase', {
  make: Effect.gen(function* () {
    const userRepository = yield* UserRepository

    return {
      execute: Effect.fn(function* () {
        const { userId } = yield* CurrentUser

        const [user] = yield* userRepository.findMany({
          where: { id: { eq: userId } },
          limit: 1,
        })
        if (!user) return yield* Effect.fail(new Unauthorized())

        return user
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
