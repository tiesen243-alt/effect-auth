import { eq } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { Session } from '@/domain/entities/session.entity'
import { User } from '@/domain/entities/user.entity'
import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'
import {
  sessions,
  users,
} from '@/infrastructure/persistence/drizzle/drizzle.schema'
import { drizzleSessionMapper } from '@/infrastructure/persistence/drizzle/mappers/session.mapper'
import { makeDrizzleRepository } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

export const drizzleSessionRepository = Layer.effect(
  SessionRepository,
  Effect.gen(function* () {
    const db = yield* Drizzle
    const baseRepository = yield* makeDrizzleRepository(
      sessions,
      [sessions.id],
      drizzleSessionMapper
    )

    return SessionRepository.of({
      ...baseRepository,

      findWithUser: Effect.fn(function* (id) {
        const [row] = yield* db
          .select({ user: users, session: sessions })
          .from(sessions)
          .innerJoin(users, eq(users.id, sessions.userId))
          .where(eq(sessions.id, id))
          .limit(1)
          .pipe(Effect.orDie)
        if (!row) return null

        return {
          session: new Session(row.session),
          user: new User(row.user),
        }
      }),

      deleteById: Effect.fn(function* (id) {
        yield* db.delete(sessions).where(eq(sessions.id, id)).pipe(Effect.orDie)
      }),
    })
  })
)
