import * as Layer from 'effect/Layer'

import { DrizzleInfrastructureModule } from '@/infrastructure/persistence/drizzle/drizzle.module'
import { authService } from '@/infrastructure/services/auth.service'
import { scryptPasswordService } from '@/infrastructure/services/password/scrypt.password.service'

export class Infrastructure {
  public static create(_persistenceDriver: 'in-memory' | 'drizzle') {
    const persistence = DrizzleInfrastructureModule.create()
    const services = Layer.mergeAll(authService, scryptPasswordService())

    return Layer.provideMerge(services, persistence)
  }
}
