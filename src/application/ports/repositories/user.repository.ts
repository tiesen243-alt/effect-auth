import * as Context from 'effect/Context'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'
import type { User } from '@/domain/entities/user.entity'

export interface IUserRepository extends IBaseRepository<User> {}

export class UserRepository extends Context.Service<
  UserRepository,
  IUserRepository
>()('application/ports/UserRepository') {}
