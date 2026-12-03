import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { TwoFactor } from '@/domain/entities/two-factor.entity'

export interface ITwoFactorRepository extends IBaseRepository<TwoFactor> {}

export class TwoFactorRepository extends Context.Service<
  TwoFactorRepository,
  ITwoFactorRepository
>()('application/ports/TwoFactorRepository') {}
