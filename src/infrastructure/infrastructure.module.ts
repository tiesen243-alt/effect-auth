import * as Layer from 'effect/Layer'

import { DrizzleInfrastructureModule } from '@/infrastructure/persistence/drizzle/drizzle.module'
import { JwtAuthService } from '@/infrastructure/services/auth/jwt.auth.service'
import { TurnstileChallengeService } from '@/infrastructure/services/challenge/turnstile.challenge.service'
import { ResendEmailService } from '@/infrastructure/services/email/resend.email.service'
import { ScryptPasswordService } from '@/infrastructure/services/password/scrypt.password.service'

export class Infrastructure {
  public static create(_persistenceDriver: 'in-memory' | 'drizzle') {
    const persistence = DrizzleInfrastructureModule.create()
    const services = Layer.mergeAll(
      JwtAuthService,
      TurnstileChallengeService,
      ResendEmailService,
      ScryptPasswordService()
    )

    return Layer.provideMerge(services, persistence)
  }
}
