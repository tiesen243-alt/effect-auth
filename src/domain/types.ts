import * as Schema from 'effect/Schema'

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
  user: Schema.Struct({
    id: User.fields.id,
    username: User.fields.username,
    email: User.fields.email,
    role: User.fields.role,
    image: User.fields.image,
  }),
  expiresAt: Schema.Date,
})
export type SessionWithUser = typeof SessionWithUser.Type
