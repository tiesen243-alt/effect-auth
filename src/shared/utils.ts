import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'
import * as Hex from 'effect/encoding/Hex'
import * as Schema from 'effect/Schema'

import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'

class TransactionRollbackError extends Schema.TaggedError<TransactionRollbackError>()(
  'TransactionRollbackError',
  {}
) {
  public override readonly message = 'Rollback'
}

export const withTransaction = Effect.fn(function* <A, E, R>(
  effect:
    | Effect.Effect<A, E, R>
    | ((
        rollback: () => Effect.Effect<void, TransactionRollbackError>
      ) => Effect.Effect<A, E, R>)
) {
  const maybeDrizzle = yield* Effect.serviceOption(Drizzle)
  const rollback = () => new TransactionRollbackError()

  if (maybeDrizzle._tag === 'Some') {
    return yield* maybeDrizzle.value.transaction((tx) => {
      const _effect = typeof effect === 'function' ? effect(rollback) : effect
      return _effect.pipe(Effect.provideService(Drizzle, tx))
    })
  }

  if (typeof effect === 'function') return yield* effect(rollback)
  return yield* effect
}, Effect.orDie)

export const getGravatarUrl = Effect.fn(function* (email: string) {
  const digest = yield* Digest.Digest

  const cleanedEmail = email.trim().toLowerCase()
  const encodedEmail = new TextEncoder().encode(cleanedEmail)

  const hash = yield* digest
    .digest(Digest.sha256, encodedEmail)
    .pipe(Effect.orDie)
  const hexHash = Hex.encode(hash)

  return `https://www.gravatar.com/avatar/${hexHash}?s=512&d=identicon`
})
