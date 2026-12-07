import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { OAuthAccount } from '@/domain/types'

export class OAuthProvider extends Context.Service<
  OAuthProvider,
  {
    readonly generateAuthorizationUrl: (
      state: string,
      code: string
    ) => Effect<URL>

    readonly validateAuthorizationCode: (
      code: string,
      codeVerifier: string
    ) => Effect<OAuthAccount>
  }
>()('application/ports/OAuthProvider') {}
