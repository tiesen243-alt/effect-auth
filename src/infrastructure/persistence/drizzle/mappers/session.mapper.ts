import { encodeSync } from 'effect/SchemaParser'

import type { DrizzleMapper } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

import { Session } from '@/domain/entities/session.entity'

export const drizzleSessionMapper: DrizzleMapper<Session, typeof Session.Type> =
  {
    toEntity: (entity) => new Session(entity),
    toRow: encodeSync(Session) as never,
  }
