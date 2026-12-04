import * as Effect from 'effect/Effect'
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
