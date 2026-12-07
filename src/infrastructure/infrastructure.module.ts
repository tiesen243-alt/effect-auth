import { env } from 'cloudflare:workers'
import * as Layer from 'effect/Layer'

import { DrizzleInfrastructureModule } from '@/infrastructure/persistence/drizzle/drizzle.module'
import { JwtAuthService } from '@/infrastructure/services/auth/jwt.auth.service'
import { TurnstileChallengeService } from '@/infrastructure/services/challenge/turnstile.challenge.service'
import { ResendEmailService } from '@/infrastructure/services/email/resend.email.service'
import { OAuthService } from '@/infrastructure/services/oauth/oauth.service'
import { GoogleProvider } from '@/infrastructure/services/oauth/providers/google.provider'
import { ScryptPasswordService } from '@/infrastructure/services/password/scrypt.password.service'
import { BytesVerificationTokenService } from '@/infrastructure/services/verification-token/bytes.verification-token.service'

export class Infrastructure {
  public static create(_persistenceDriver: 'in-memory' | 'drizzle') {
    const persistence = DrizzleInfrastructureModule.create()
    const services = Layer.mergeAll(
      JwtAuthService,
      TurnstileChallengeService,
      ResendEmailService,
      ScryptPasswordService(),
      BytesVerificationTokenService,

      OAuthService({
        google: GoogleProvider({
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
        }),
      })
    )

    return Layer.provideMerge(services, persistence)
  }
}
