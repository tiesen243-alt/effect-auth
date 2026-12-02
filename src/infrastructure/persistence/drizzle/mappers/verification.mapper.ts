import { encodeSync } from 'effect/SchemaParser'

import type { DrizzleMapper } from '@/infrastructure/persistence/drizzle/repositories/base.repository'

import { Verification } from '@/domain/verification.entity'

export const drizzleVerificationMapper: DrizzleMapper<
  Verification,
  typeof Verification.Type
> = {
  toEntity: (entity) => new Verification(entity),
  toRow: encodeSync(Verification) as never,
}
