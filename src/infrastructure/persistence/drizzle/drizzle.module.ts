import * as Layer from 'effect/Layer'

import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'
import { drizzleAccountRepository } from '@/infrastructure/persistence/drizzle/repositories/account.repository'
import { drizzleSessionRepository } from '@/infrastructure/persistence/drizzle/repositories/session.repository'
import { drizzleUserRepository } from '@/infrastructure/persistence/drizzle/repositories/user.repository'
import { drizzleVerificationRepository } from '@/infrastructure/persistence/drizzle/repositories/vefication.repository'

export class DrizzleInfrastructureModule {
  public static create() {
    return Layer.provide(this.repositories, Drizzle.layer)
  }

  private static get repositories() {
    return Layer.mergeAll(
      drizzleAccountRepository,
      drizzleSessionRepository,
      drizzleUserRepository,
      drizzleVerificationRepository
    )
  }
}
