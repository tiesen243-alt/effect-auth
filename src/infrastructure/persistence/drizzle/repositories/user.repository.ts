import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { UserRepository } from '@/application/ports/repositories/user.repository'
import { users } from '@/infrastructure/persistence/drizzle/drizzle.schema'
import { drizzleUserMapper } from '@/infrastructure/persistence/drizzle/mappers/user.mapper'
import { makeDrizzleRepository } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

export const drizzleUserRepository = Layer.effect(
  UserRepository,
  Effect.gen(function* () {
    const baseRepository = yield* makeDrizzleRepository(
      users,
      [users.id],
      drizzleUserMapper
    )

    return UserRepository.of({
      ...baseRepository,
    })
  })
)
