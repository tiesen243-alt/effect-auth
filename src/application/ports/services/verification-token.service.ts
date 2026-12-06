import type * as Effect from 'effect/Effect'
import type * as Redacted from 'effect/Redacted'

import * as Context from 'effect/Context'

import type { User } from '@/domain/entities/user.entity'
import type {
  Verification,
  VerificationType,
} from '@/domain/entities/verification.entity'
import type { InvalidVerificationToken } from '@/domain/errors/auth.error'

export class VerificationTokenService extends Context.Service<
  VerificationTokenService,
  {
    readonly generate: (
      expiresInMinutes?: number
    ) => Effect.Effect<{ secret: string; hash: Uint8Array; expiresAt: Date }>

    readonly verify: (
      token: Redacted.Redacted,
      type: VerificationType
    ) => Effect.Effect<
      { verification: Verification; user: User },
      InvalidVerificationToken
    >
  }
>()('application/ports/services/VerificationTokenService') {}
