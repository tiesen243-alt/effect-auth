import * as Effect from 'effect/Effect'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'
import * as HttpServerResponse from 'effect/http/HttpServerResponse'

import { OAuthProvider } from '@/application/ports/oauth-provider.ts'
import { OAuthService } from '@/application/ports/services/oauth.service'
import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { OAuthUseCase } from '@/application/use-cases/oauth/oauth.use-case'
import { InvalidParameter } from '@/domain/errors/oauth.error'
import { Api } from '@/presentation/api'
import {
  ACCESS_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  OAUTH_CODE_COOKIE,
  OAUTH_LINK_COOKIE,
  OAUTH_REDIRECT_COOKIE,
  OAUTH_STATE_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from '@/shared/constants'
import { generateStateOrCode } from '@/shared/crypto'

export const OAuthController = HttpApiBuilder.group(
  Api,
  'oauth',
  Effect.fn(function* (handlers) {
    return handlers

      .handle(
        'redirect',
        Effect.fn(function* ({ params, query }) {
          const state = yield* generateStateOrCode
          const code = yield* generateStateOrCode

          const url = yield* OAuthProvider.use((s) =>
            s.generateAuthorizationUrl(state, code)
          ).pipe(OAuthService.provide(params.provider))

          const maxAge = '5 minutes' as const
          const { redirect = '/', link = 'false' } = query
          return yield* HttpServerResponse.redirect(url).pipe(
            HttpServerResponse.setCookies([
              [OAUTH_STATE_COOKIE, state, { ...COOKIE_OPTIONS, maxAge }],
              [OAUTH_CODE_COOKIE, code, { ...COOKIE_OPTIONS, maxAge }],
              [OAUTH_REDIRECT_COOKIE, redirect, { ...COOKIE_OPTIONS, maxAge }],
              [OAUTH_LINK_COOKIE, link, { ...COOKIE_OPTIONS, maxAge }],
            ]),
            Effect.orDie
          )
        })
      )

      .handle(
        'callback',
        Effect.fn(function* ({ params, query, request }) {
          const { code, state } = query
          const storedCode = request.cookies[OAUTH_CODE_COOKIE]
          const storedState = request.cookies[OAUTH_STATE_COOKIE]
          const link = (request.cookies[OAUTH_LINK_COOKIE] ?? 'false') as
            | 'true'
            | 'false'

          const isMissingParams = !code || !state || !storedCode || !storedState
          if (isMissingParams || state !== storedState)
            return yield* Effect.fail(new InvalidParameter())

          const account = yield* OAuthProvider.use((s) =>
            s.validateAuthorizationCode(code, storedCode)
          ).pipe(OAuthService.provide(params.provider))

          const { accessToken, refreshToken, expiresAt } =
            yield* OAuthUseCase.use((s) =>
              s.execute({
                oauthAccount: account,
                provider: params.provider,
                link,
              })
            )

          const original = new URL(request.originalUrl)
          const redirectUri = new URL(
            (request.cookies[OAUTH_REDIRECT_COOKIE] ?? '/').replace(
              /^(?<protocol>https?|exp):\/(?!\/)/u,
              '$1://'
            ),
            original.origin
          )
          if (redirectUri.origin !== original.origin) {
            redirectUri.searchParams.set('access_token', accessToken)
            redirectUri.searchParams.set('refresh_token', refreshToken)
          }

          return yield* HttpServerResponse.redirect(redirectUri).pipe(
            HttpServerResponse.setCookies([
              ...(link === 'false'
                ? ([
                    [
                      REFRESH_TOKEN_COOKIE,
                      refreshToken,
                      { ...COOKIE_OPTIONS, expires: expiresAt },
                    ],
                    [
                      ACCESS_TOKEN_COOKIE,
                      accessToken,
                      { ...COOKIE_OPTIONS, maxAge: '15 minutes' },
                    ],
                  ] as const)
                : []),
              [OAUTH_STATE_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
              [OAUTH_CODE_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
              [OAUTH_REDIRECT_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
              [OAUTH_LINK_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
            ]),
            Effect.orDie
          )
        })
      )

      .handleAll(() => NotImplUseCase.use((s) => s.execute()))
  })
)
