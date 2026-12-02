import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

export class NotImplUseCase extends Context.Service<
  NotImplUseCase,
  {
    readonly execute: () => Effect.Effect<{ status: 200; message: string }>
  }
>()('application/use-cases/NotImplUseCase', {
  make: Effect.gen(function* () {
    return {
      execute: Effect.fn(function* () {
        return {
          status: 200,
          message: 'Not Implement',
        }
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
