import { encodeSync } from 'effect/SchemaParser'

import type { DrizzleMapper } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

import { Account } from '@/domain/entities/account.entity'

export const drizzleAccountMapper: DrizzleMapper<Account, typeof Account.Type> =
  {
    toEntity: (entity) => new Account(entity),
    toRow: encodeSync(Account) as never,
  }
