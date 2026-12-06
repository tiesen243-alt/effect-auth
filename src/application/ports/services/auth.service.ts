import type { Effect } from 'effect/Effect'
import type { HttpServerRequest } from 'effect/http/HttpServerRequest'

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
    }) => Effect<string, Unauthorized>

    readonly verifyAccessToken: (
      token: string
    ) => Effect<{ userId: UserId; userRole: UserRole }, Unauthorized>

    readonly createRefreshToken: (
      userId: UserId
    ) => Effect<
      { refreshToken: string; expiresAt: Date },
      never,
      HttpServerRequest
    >

    readonly verifyRefreshToken: (
      token: string
    ) => Effect<SessionWithUser, Unauthorized, HttpServerRequest>
  }
>()('application/ports/services/AuthService') {}
