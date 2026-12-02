import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/base.repository'
import type { User } from '@/domain/user.entity'
import type { Verification, VerificationId } from '@/domain/verification.entity'

export interface IVerificationRepository extends IBaseRepository<Verification> {
  findWithUser: (
    id: VerificationId
  ) => Effect<{ verification: Verification; user: User } | null>
}

export class VerificationRepository extends Context.Service<
  VerificationRepository,
  IVerificationRepository
>()('application/ports/VerificationRepository') {}
