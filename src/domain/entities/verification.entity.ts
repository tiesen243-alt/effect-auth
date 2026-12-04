import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/entities/user.entity'
import { createId } from '@/shared/cuid'
import { Cuid2 } from '@/shared/schema'

export const VerificationId = Cuid2.pipe(
  Schema.brand('domain/entities/VerificationId')
)
export type VerificationId = typeof VerificationId.Type

export const verificationTypes = ['verify_email', 'reset_password'] as const
export type VerificationType = (typeof verificationTypes)[number]

export class Verification extends Schema.TaggedClass<Verification>()(
  'domain/entities/Verification',
  {
    id: VerificationId,
    userId: UserId,
    token: Schema.Uint8Array,
    type: Schema.Literals(verificationTypes),
    expiresAt: Schema.Date,
    createdAt: Schema.Date,
  }
) {
  public static create = Effect.fn(function* (
    props: Pick<Verification, 'userId' | 'token' | 'type' | 'expiresAt'>
  ) {
    const id = (yield* createId) as VerificationId

    return new Verification({
      ...props,
      id,
      createdAt: new Date(),
    })
  })

  public update(override: Partial<Pick<Verification, 'token' | 'expiresAt'>>) {
    return new Verification({
      ...structuredClone(this),
      ...override,
    })
  }
}
