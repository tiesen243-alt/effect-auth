import * as Schema from 'effect/Schema'
import * as Struct from 'effect/Struct'

import { SessionId } from '@/domain/entities/session.entity'
import { User } from '@/domain/entities/user.entity'

export const AccessTokenClaims = Schema.Struct({
  sub: User.fields.id,
  role: User.fields.role,
  iss: Schema.String,
  iat: Schema.Number,
  exp: Schema.Number,
})
export type AccessTokenClaims = typeof AccessTokenClaims.Type

export const SessionWithUser = Schema.Struct({
  id: SessionId,
  user: User.mapFields(
    Struct.pick(['id', 'username', 'email', 'role', 'image'])
  ),
  expiresAt: Schema.Date,
})
export type SessionWithUser = typeof SessionWithUser.Type
