import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/entities/user.entity'

export const SessionId = Schema.String.pipe(
  Schema.brand('domain/entities/SessionId')
)
export type SessionId = typeof SessionId.Type

export class Session extends Schema.TaggedClass<Session>()(
  'domain/entities/Session',
  {
    id: SessionId,
    userId: UserId,
    token: Schema.Uint8Array,
    expiresAt: Schema.Date,
    userAgent: Schema.NullOr(Schema.String),
    ipAddress: Schema.NullOr(Schema.String),
    createdAt: Schema.Date,
  }
) {
  public static create = Effect.fn(function* (
    props: Pick<
      Session,
      'id' | 'userId' | 'token' | 'expiresAt' | 'userAgent' | 'ipAddress'
    >
  ) {
    const now = new Date()

    return new Session({ ...props, createdAt: now })
  })

  public update(override: Partial<Pick<Session, 'expiresAt'>>) {
    return new Session({ ...structuredClone(this), ...override })
  }
}
