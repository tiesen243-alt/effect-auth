import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { User } from '@/domain/entities/user.entity'
import type {
  Verification,
  VerificationId,
} from '@/domain/entities/verification.entity'

export interface IVerificationRepository extends IBaseRepository<Verification> {
  readonly findWithUser: (
    id: VerificationId
  ) => Effect<{ verification: Verification; user: User } | null>

  readonly findByEmail: (
    email: string
  ) => Effect<{ username: User['username']; verification: Verification } | null>
}

export class VerificationRepository extends Context.Service<
  VerificationRepository,
  IVerificationRepository
>()('application/ports/VerificationRepository') {}
