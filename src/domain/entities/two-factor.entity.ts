import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/entities/user.entity'

export class TwoFactor extends Schema.TaggedClass<TwoFactor>()(
  'domain/entities/TwoFactor',
  {
    id: UserId,
    secret: Schema.NullOr(Schema.Uint8Array),
    pendingSecret: Schema.NullOr(Schema.Uint8Array),
    enabledAt: Schema.NullOr(Schema.Date),
    lastTotpStep: Schema.NullOr(Schema.Number),
    createdAt: Schema.Date,
    updatedAt: Schema.Date,
  }
) {
  public static create = Effect.fn(function* (
    props: Pick<TwoFactor, 'id' | 'secret' | 'pendingSecret'>
  ) {
    const now = new Date()

    return new TwoFactor({
      ...props,
      enabledAt: null,
      lastTotpStep: null,
      createdAt: now,
      updatedAt: now,
    })
  })

  public update(
    override: Partial<Omit<TwoFactor, 'enabledAt' | 'lastTotpStep'>>
  ) {
    return new TwoFactor({
      ...structuredClone(this),
      ...override,
      updatedAt: new Date(),
    })
  }
}
