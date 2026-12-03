// oxlint-disable jsdoc/require-returns
import {
  index,
  integer,
  primaryKey,
  snakeCase,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

import type { RecoveryCodeId } from '@/domain/entities/recovery-code.entity'
import type { SessionId } from '@/domain/entities/session.entity'
import type { UserId } from '@/domain/entities/user.entity'
import type { VerificationId } from '@/domain/entities/verification.entity'

import { userRoles, userStatuses } from '@/domain/entities/user.entity'
import { verificationTypes } from '@/domain/entities/verification.entity'

/*****************************
 * ENUMS
 *****************************/

// export const userRoleEnum = pgEnum('user_role', userRoles)
//
// export const userStatusEnum = pgEnum('user_status', userStatuses)

const id = () => text({ length: 24 }).notNull()
const createdAt = integer({ mode: 'timestamp_ms' }).notNull()
const updatedAt = integer({ mode: 'timestamp_ms' }).notNull()
const timestamp = () => integer({ mode: 'timestamp_ms' })

/*****************************
 * TABLES
 *****************************/

export const users = snakeCase.table(
  'users',
  (t) => ({
    id: id().primaryKey().$type<UserId>(),

    email: t.text({ length: 320 }).notNull(),
    username: t.text({ length: 20 }).notNull(),
    role: t.text({ enum: userRoles }).notNull(),
    image: t.text({ length: 255 }),
    status: t.text({ enum: userStatuses }).notNull(),
    verifiedAt: timestamp(),
    createdAt,
    updatedAt,
  }),
  (t) => [
    uniqueIndex('users_email_uq_idx').on(t.email),
    uniqueIndex('users_username_uq_idx').on(t.username),
  ]
)

export const accounts = snakeCase.table(
  'accounts',
  (t) => ({
    provider: t.text({ length: 50 }).notNull(),
    providerId: t.text({ length: 100 }).notNull(),
    userId: id()
      .references(() => users.id, { onDelete: 'cascade' })
      .$type<UserId>(),

    password: t.text(),
    updatedAt,
  }),
  (t) => [
    primaryKey({ columns: [t.provider, t.providerId] }),
    index('accounts_user_id_idx').on(t.userId),
  ]
)

export const sessions = snakeCase.table(
  'sessions',
  (t) => ({
    id: id().primaryKey().$type<SessionId>(),
    userId: id()
      .references(() => users.id, { onDelete: 'cascade' })
      .$type<UserId>(),

    token: t.blob({ mode: 'buffer' }).notNull(),
    expiresAt: timestamp().notNull(),
    userAgent: t.text({ length: 255 }),
    ipAddress: t.text({ length: 255 }),
    createdAt,
  }),
  (t) => [
    uniqueIndex('sessions_token_uq_idx').on(t.token),
    index('sessions_user_id_idx').on(t.userId),
    index('sessions_expires_at_idx').on(t.expiresAt),
  ]
)

export const twoFactors = snakeCase.table('two_factors', (t) => ({
  id: id()
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' })
    .$type<UserId>(),

  secret: t.blob({ mode: 'buffer' }),
  pendingSecret: t.blob({ mode: 'buffer' }),
  enabledAt: timestamp(),
  lastTotpStep: t.integer(),
  createdAt,
  updatedAt,
}))

export const recoveryCodes = snakeCase.table(
  'recovery_codes',
  (t) => ({
    id: id().primaryKey().$type<RecoveryCodeId>(),
    userId: id()
      .references(() => users.id, { onDelete: 'cascade' })
      .$type<UserId>(),

    code: t.blob({ mode: 'buffer' }).notNull(),
    usedAt: timestamp(),
    createdAt,
  }),
  (t) => [
    uniqueIndex('recovery_codes_user_id_code_uq_idx').on(t.userId, t.code),
  ]
)

export const verifications = snakeCase.table(
  'verifications',
  (t) => ({
    id: id().primaryKey().$type<VerificationId>(),
    userId: id()
      .references(() => users.id, { onDelete: 'cascade' })
      .$type<UserId>(),

    token: t.blob({ mode: 'buffer' }).notNull(),
    type: t.text({ enum: verificationTypes }).notNull(),
    expiresAt: timestamp().notNull(),
    createdAt,
  }),
  (t) => [
    uniqueIndex('verifications_token_uq_idx').on(t.token),
    index('verifications_user_id_type_idx').on(t.userId, t.type),
    index('verifications_expires_at_idx').on(t.expiresAt),
  ]
)
