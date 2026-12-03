import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { RecoveryCode } from '@/domain/entities/recovery-code.entity'

export interface IRecoveryCodeRepository extends IBaseRepository<RecoveryCode> {}

export class RecoveryCodeRepository extends Context.Service<
  RecoveryCodeRepository,
  IRecoveryCodeRepository
>()('application/ports/RecoveryCodeRepository') {}
