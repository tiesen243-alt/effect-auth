import { eq } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { User } from '@/domain/entities/user.entity'
import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'
import {
  accounts,
  users,
} from '@/infrastructure/persistence/drizzle/drizzle.schema'
import { drizzleAccountMapper } from '@/infrastructure/persistence/drizzle/mappers/account.mapper'
import { makeDrizzleRepository } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

export const drizzleAccountRepository = Layer.effect(
  AccountRepository,
  Effect.gen(function* () {
    const db = yield* Drizzle
    const baseRepository = yield* makeDrizzleRepository(
      accounts,
      [accounts.provider, accounts.providerId],
      drizzleAccountMapper
    )

    return AccountRepository.of({
      ...baseRepository,

      findWithUser: Effect.fn(function* ({ provider, providerId, email }) {
        let query = db
          .select({ user: users, password: accounts.password })
          .from(accounts)
          .innerJoin(users, eq(users.id, accounts.userId))
          .where(eq(accounts.provider, provider))
          .limit(1)
          .$dynamic()

        if (providerId) query = query.where(eq(accounts.providerId, providerId))
        else if (email) query = query.where(eq(users.email, email))
        else return null

        const [row] = yield* query.pipe(Effect.orDie)
        if (!row) return null

        return {
          user: new User(row.user),
          password: row.password,
        }
      }),
    })
  })
)
