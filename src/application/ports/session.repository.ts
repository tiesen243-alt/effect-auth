import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/base.repository'
import type { Session, SessionId } from '@/domain/session.entity'
import type { User } from '@/domain/user.entity'

export interface ISessionRepository extends IBaseRepository<Session> {
  findWithUser: (
    id: SessionId
  ) => Effect<{ session: Session; user: User } | null>
}

export class SessionRepository extends Context.Service<
  SessionRepository,
  ISessionRepository
>()('application/ports/SessionRepository') {}
