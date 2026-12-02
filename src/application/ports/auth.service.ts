import type { Digest } from 'effect/crypto/Digest'
import type { SecureRandom } from 'effect/crypto/SecureRandom'
import type { Signature } from 'effect/crypto/Signature'
import type { Effect } from 'effect/Effect'
import type { Redacted } from 'effect/Redacted'

import * as Context from 'effect/Context'

import type { Unauthorized } from '@/domain/auth.error'
import type { SessionWithUser } from '@/domain/types'
import type { UserId, UserRole } from '@/domain/user.entity'

export class AuthService extends Context.Service<
  AuthService,
  {
    readonly createAccessToken: (input: {
      userId: UserId
      userRole: UserRole
    }) => Effect<Redacted, never, Signature>

    readonly verifyAccessToken: (
      token: string
    ) => Effect<{ userId: UserId; userRole: UserRole }, Unauthorized, Signature>

    readonly createRefreshToken: (
      userId: UserId
    ) => Effect<
      { refreshToken: string; expiresAt: Date },
      never,
      Digest | SecureRandom
    >

    readonly verifyRefreshToken: (
      token: string
    ) => Effect<SessionWithUser, Unauthorized, Digest>
  }
>()('application/ports/AuthService') {}
