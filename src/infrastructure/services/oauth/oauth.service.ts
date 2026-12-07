import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { OAuthProvider } from '@/application/ports/oauth-provider.ts'

import { OAuthService as OAuthServiceCtx } from '@/application/ports/services/oauth.service'
import { ProviderNotSupported } from '@/domain/errors/oauth.error'

export const OAuthService = (
  providers: Record<string, Layer.Layer<OAuthProvider>>
) =>
  Layer.succeed(
    OAuthServiceCtx,
    OAuthServiceCtx.of({
      provide: Effect.fn(function* (provider, effect) {
        const layer = providers[provider]

        if (!layer)
          return yield* Effect.fail(
            new ProviderNotSupported({ data: { provider } })
          )

        return yield* effect.pipe(Effect.provide(layer))
      }),
    })
  )
