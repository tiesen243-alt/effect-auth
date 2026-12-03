import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/entities/user.entity'
import { createId } from '@/shared/cuid'
import { Cuid2 } from '@/shared/schema'

export const RecoveryCodeId = Cuid2.pipe(
  Schema.brand('domain/entities/RecoveryCodeId')
)
export type RecoveryCodeId = typeof RecoveryCodeId.Type

export class RecoveryCode extends Schema.TaggedClass<RecoveryCode>()(
  'domain/entities/RecoveryCode',
  {
    id: RecoveryCodeId,
    userId: UserId,
    code: Schema.String,
    usedAt: Schema.NullOr(Schema.Date),
    createdAt: Schema.Date,
  }
) {
  public static create = Effect.fn(function* (
    props: Pick<RecoveryCode, 'userId' | 'code'>
  ) {
    const id = (yield* createId) as RecoveryCodeId
    return new RecoveryCode({
      ...props,
      id,
      usedAt: null,
      createdAt: new Date(),
    })
  })

  public use() {
    return new RecoveryCode({
      ...structuredClone(this),
      usedAt: new Date(),
    })
  }

  public get isUsed() {
    return this.usedAt !== null
  }
}
