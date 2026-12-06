import * as Layer from 'effect/Layer'

import { DrizzleInfrastructureModule } from '@/infrastructure/persistence/drizzle/drizzle.module'
import { JwtAuthService } from '@/infrastructure/services/auth/jwt.auth.service'
import { TurnstileChallengeService } from '@/infrastructure/services/challenge/turnstile.challenge.service'
import { CloudflareEmailService } from '@/infrastructure/services/email/cloudflare.email.service'
import { ScryptPasswordService } from '@/infrastructure/services/password/scrypt.password.service'
import { BytesVerificationTokenService } from '@/infrastructure/services/verification-token/bytes.verification-token.service'

export class Infrastructure {
  public static create(_persistenceDriver: 'in-memory' | 'drizzle') {
    const persistence = DrizzleInfrastructureModule.create()
    const services = Layer.mergeAll(
      JwtAuthService,
      TurnstileChallengeService,
      CloudflareEmailService,
      ScryptPasswordService(),
      BytesVerificationTokenService
    )

    return Layer.provideMerge(services, persistence)
  }
}
