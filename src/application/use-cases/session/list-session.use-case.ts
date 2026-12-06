import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ListSessionDto } from '@/application/dtos/session/list-session.dto'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'

export class ListSessionUseCase extends Context.Service<
  ListSessionUseCase,
  {
    readonly execute: (
      input: ListSessionDto.Input
    ) => Effect.Effect<ListSessionDto.Output, never, CurrentUser>
  }
>()('application/use-cases/auth/ListSessionUseCase', {
  make: Effect.gen(function* () {
    const sessionRepository = yield* SessionRepository

    return {
      execute: Effect.fn(function* (input) {
        const { userId } = yield* CurrentUser
        const { page, limit } = input
        const offset = (page - 1) * limit

        const { sessions, total } = yield* Effect.all(
          {
            sessions: sessionRepository.findMany({
              where: { userId: { eq: userId } },
              orderBy: { createdAt: 'desc' },
              limit,
              offset,
            }),
            total: sessionRepository.count({ userId: { eq: userId } }),
          },
          { concurrency: 'unbounded' }
        )
        const totalPage = Math.ceil(total / limit)

        return {
          sessions,
          meta: { page, pageSize: limit, total, totalPage },
        } satisfies ListSessionDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
