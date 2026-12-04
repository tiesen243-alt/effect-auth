import { and, eq } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { User } from '@/domain/entities/user.entity'
import { Verification } from '@/domain/entities/verification.entity'
import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'
import {
  users,
  verifications,
} from '@/infrastructure/persistence/drizzle/drizzle.schema'
import { drizzleVerificationMapper } from '@/infrastructure/persistence/drizzle/mappers/verification.mapper'
import { makeDrizzleRepository } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

export const drizzleVerificationRepository = Layer.effect(
  VerificationRepository,
  Effect.gen(function* () {
    const db = yield* Drizzle
    const baseRepository = yield* makeDrizzleRepository(
      verifications,
      [verifications.id],
      drizzleVerificationMapper
    )

    return VerificationRepository.of({
      ...baseRepository,

      findWithUser: Effect.fn(function* (id) {
        const [row] = yield* db
          .select({ verification: verifications, user: users })
          .from(verifications)
          .innerJoin(users, eq(verifications.userId, users.id))
          .where(eq(verifications.id, id))
          .limit(1)
          .pipe(Effect.orDie)
        if (!row) return null

        return {
          verification: new Verification(row.verification),
          user: new User(row.user),
        }
      }),

      findByEmail: Effect.fn(function* (email) {
        const [row] = yield* db
          .select({
            username: users.username,
            verification: verifications,
          })
          .from(verifications)
          .innerJoin(users, eq(users.id, verifications.userId))
          .where(
            and(eq(users.email, email), eq(verifications.type, 'verify_email'))
          )
          .limit(1)
          .pipe(Effect.orDie)
        if (!row) return null

        return {
          username: row.username,
          verification: new Verification(row.verification),
        }
      }),
    })
  })
)
