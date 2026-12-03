import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { Session, SessionId } from '@/domain/entities/session.entity'
import type { User } from '@/domain/entities/user.entity'

export interface ISessionRepository extends IBaseRepository<Session> {
  readonly findWithUser: (
    id: SessionId
  ) => Effect<{ session: Session; user: User } | null>

  readonly deleteById: (id: SessionId) => Effect<void>
}

export class SessionRepository extends Context.Service<
  SessionRepository,
  ISessionRepository
>()('application/ports/SessionRepository') {}
