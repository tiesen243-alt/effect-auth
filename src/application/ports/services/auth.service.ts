import type { Digest } from 'effect/crypto/Digest'
import type { SecureRandom } from 'effect/crypto/SecureRandom'
import type { Signature } from 'effect/crypto/Signature'
import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { UserId, UserRole } from '@/domain/entities/user.entity'
import type { Unauthorized } from '@/domain/errors/auth.error'
import type { SessionWithUser } from '@/domain/types'

export class AuthService extends Context.Service<
  AuthService,
  {
    readonly createAccessToken: (input: {
      userId: UserId
      userRole: UserRole
    }) => Effect<string, never, Signature>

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
>()('application/ports/services/AuthService') {}
