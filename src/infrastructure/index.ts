import * as Layer from 'effect/Layer'

import { DrizzleInfrastructureModule } from '@/infrastructure/persistence/drizzle/drizzle.module'
import { authService } from '@/infrastructure/services/auth.service'

export class Infrastructure {
  public static create(_persistenceDriver: 'in-memory' | 'drizzle') {
    const persistence = DrizzleInfrastructureModule.create()
    const services = Layer.mergeAll(authService)

    return Layer.provideMerge(services, persistence)
  }
}
