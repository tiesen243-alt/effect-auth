import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { Account } from '@/domain/entities/account.entity'
import type { User } from '@/domain/entities/user.entity'

export interface IAccountRepository extends IBaseRepository<Account> {
  findWithUser: (opts: {
    provider: string
    providerId?: string
    email?: string
  }) => Effect<{
    user: User
    password: Account['password']
  } | null>
}

export class AccountRepository extends Context.Service<
  AccountRepository,
  IAccountRepository
>()('application/ports/AccountRepository') {}
