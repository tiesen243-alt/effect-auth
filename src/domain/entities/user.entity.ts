import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { createId } from '@/shared/cuid'
import { Cuid2, Email } from '@/shared/schema'

export const UserId = Cuid2.pipe(Schema.brand('domain/entities/UserId'))
export type UserId = typeof UserId.Type

export const userRoles = ['admin', 'user'] as const
export type UserRole = (typeof userRoles)[number]

export const userStatuses = ['active', 'inactive', 'locked'] as const
export type UserStatus = (typeof userStatuses)[number]

export class User extends Schema.TaggedClass<User>()('domain/entities/User', {
  id: UserId,
  email: Email,
  username: Schema.String.check(
    Schema.isMinLength(4, { message: 'Must be at least 4 characters' }),
    Schema.isMaxLength(20, { message: 'Must be at most 20 characters' })
  ),
  role: Schema.Literals(userRoles),
  image: Schema.NullOr(Schema.String),
  status: Schema.Literals(userStatuses),
  verifiedAt: Schema.NullOr(Schema.Date),
  createdAt: Schema.Date,
  updatedAt: Schema.Date,
}) {
  public static create = Effect.fn(function* (
    props: Pick<User, 'email' | 'username' | 'image' | 'verifiedAt'>
  ) {
    const id = (yield* createId) as UserId
    const now = new Date()

    return new User({
      ...props,
      id,
      role: 'user',
      status: 'inactive',
      createdAt: now,
      updatedAt: now,
    })
  })

  public update(
    override: Partial<
      Pick<User, 'username' | 'role' | 'image' | 'status' | 'verifiedAt'>
    >
  ) {
    const now = new Date()

    return new User({
      ...structuredClone(this),
      ...override,
      updatedAt: now,
    })
  }
}
