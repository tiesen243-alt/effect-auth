import * as Effect from 'effect/Effect'
import { HttpClient } from 'effect/http/HttpClient'
import * as HttpClientResponse from 'effect/http/HttpClientResponse'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'

import { OAuthProvider } from '@/application/ports/oauth-provider.ts'
import { Authorization } from '@/infrastructure/services/oauth/authorization'

const AUTHORIZATION_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'
const API_ENDPOINT = 'https://openidconnect.googleapis.com/v1/userinfo'

const GoogleUserSchema = Schema.Struct({
  sub: Schema.String,
  name: Schema.String,
  email: Schema.String,
  picture: Schema.String,
})

export const GoogleProvider = ({
  clientId,
  clientSecret,
}: Readonly<{ clientId: string; clientSecret: string }>) =>
  Layer.effect(
    OAuthProvider,
    Effect.gen(function* () {
      const authorization = new Authorization('google', clientId, clientSecret)
      const httpClient = yield* Effect.serviceOption(HttpClient)
      if (httpClient._tag === 'None')
        return OAuthProvider.of({
          generateAuthorizationUrl: () => Effect.succeed(new URL('')),
          validateAuthorizationCode: () => Effect.die(''),
        })

      return OAuthProvider.of({
        generateAuthorizationUrl: (state, code) =>
          authorization.createWithPKCE(
            AUTHORIZATION_ENDPOINT,
            state,
            ['openid', 'email', 'profile'],
            code
          ),

        validateAuthorizationCode: Effect.fn(function* (code, codeVerifier) {
          const token = yield* authorization
            .validate(TOKEN_ENDPOINT, code, codeVerifier)
            .pipe(Effect.provideService(HttpClient, httpClient.value))

          const response = yield* httpClient.value
            .get(API_ENDPOINT, {
              headers: { Authorization: `Bearer ${token.access_token}` },
            })
            .pipe(
              Effect.flatMap(HttpClientResponse.filterStatusOk),
              Effect.flatMap(
                HttpClientResponse.schemaBodyJson(GoogleUserSchema)
              ),
              Effect.orDie
            )

          return {
            id: response.sub,
            name: response.name,
            email: response.email,
            image: response.picture
              ? response.picture.replace('=s96-c', '')
              : null,
          }
        }),
      })
    })
  )
