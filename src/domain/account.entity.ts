import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/user.entity'
import { Password } from '@/shared/schema'

export class Account extends Schema.TaggedClass<Account>()('domain/Account', {
  provider: Schema.String,
  providerId: Schema.String,
  userId: UserId,
  password: Schema.NullOr(Password),
  updatedAt: Schema.Date,
}) {
  public static create = Effect.fn(function* (
    props: Pick<Account, 'provider' | 'providerId' | 'userId' | 'password'>
  ) {
    return new Account({ ...props, updatedAt: new Date() })
  })

  public update(override: Partial<Account>) {
    return new Account({
      ...structuredClone(this),
      ...override,
      updatedAt: new Date(),
    })
  }
}
