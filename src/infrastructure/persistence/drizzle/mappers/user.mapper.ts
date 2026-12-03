import { encodeSync } from 'effect/SchemaParser'

import type { DrizzleMapper } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

import { User } from '@/domain/entities/user.entity'

export const drizzleUserMapper: DrizzleMapper<User, typeof User.Type> = {
  toEntity: (entity) => new User(entity),
  toRow: encodeSync(User) as never,
}
