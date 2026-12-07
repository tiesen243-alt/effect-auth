import * as Effect from 'effect/Effect'
import * as HttpClient from 'effect/http/HttpClient'
import * as HttpClientResponse from 'effect/http/HttpClientResponse'
import * as Schema from 'effect/Schema'

import { generateCodeChallenge } from '@/shared/crypto'
import { getBaseUrl } from '@/shared/utils'

export class Authorization {
  private readonly redirectUri: string

  public constructor(
    provider: string,
    private readonly clientId: string,
    private readonly clientSecret: string
  ) {
    this.redirectUri = `${getBaseUrl()}/api/auth/oauth/${provider}/callback`
  }

  public createWithoutPKCE = Effect.fn(
    { self: this },
    function* (endpoint: string, state: string, scopes: string[]) {
      const url = new URL(endpoint)
      url.searchParams.set('response_type', 'code')
      url.searchParams.set('client_id', this.clientId)
      url.searchParams.set('state', state)

      if (scopes.length > 0) url.searchParams.set('scope', scopes.join(' '))
      url.searchParams.set('redirect_uri', this.redirectUri)

      return yield* Effect.succeed(url)
    }
  )

  public createWithPKCE = Effect.fn(
    { self: this },
    function* (
      endpoint: string,
      state: string,
      scopes: string[],
      codeVerifier: string,
      codeChallengeMethod: 'S256' | 'plain' = 'S256'
    ) {
      const url = yield* this.createWithoutPKCE(endpoint, state, scopes)

      if (codeChallengeMethod === 'S256') {
        const codeChallenge = yield* generateCodeChallenge(codeVerifier)
        url.searchParams.set('code_challenge', codeChallenge)
        url.searchParams.set('code_challenge_method', 'S256')
      } else {
        url.searchParams.set('code_challenge', codeVerifier)
        url.searchParams.set('code_challenge_method', 'plain')
      }

      return url
    }
  )

  public validate = Effect.fn(
    { self: this },
    function* (
      endpoint: string,
      code: string,
      codeVerifier: string | null = null
    ) {
      const httpClient = yield* HttpClient.HttpClient

      const urlParams = new URLSearchParams()
      urlParams.set('grant_type', 'authorization_code')
      urlParams.set('redirect_uri', this.redirectUri)
      urlParams.set('client_id', this.clientId)
      urlParams.set('code', code)

      if (codeVerifier) urlParams.set('code_verifier', codeVerifier)

      return yield* httpClient
        .post(endpoint, {
          urlParams,
          headers: {
            Authorization: `Basic ${this.credentials}`,
            Accept: 'application/json',
          },
        })
        .pipe(
          Effect.flatMap(HttpClientResponse.filterStatusOk),
          Effect.flatMap(HttpClientResponse.schemaBodyJson(OAuthToken)),
          Effect.orDie
        )
    }
  )

  private get credentials(): string {
    const credentials = `${this.clientId}:${this.clientSecret}`
    const bytes = new TextEncoder().encode(credentials)
    return btoa(String.fromCodePoint(...bytes))
  }
}

const OAuthToken = Schema.Struct({
  access_token: Schema.String,
  token_type: Schema.String,
  expires_in: Schema.Number,
})
