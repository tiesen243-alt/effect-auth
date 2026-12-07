import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'

import type { OAuthProvider } from '@/application/ports/oauth-provider.ts'
import type { ProviderNotSupported } from '@/domain/errors/oauth.error'

export class OAuthService extends Context.Service<
  OAuthService,
  {
    readonly provide: <A, E, R>(
      provider: string,
      effect: Effect.Effect<A, E, R | OAuthProvider>
    ) => Effect.Effect<A, E | ProviderNotSupported, R>
  }
>()('application/ports/services/OAuthService') {
  public static readonly provide =
    <A, E, R>(provider: string) =>
    (effect: Effect.Effect<A, E, R | OAuthProvider>) =>
      Effect.flatMap(this, (s) => s.provide(provider, effect))
}
