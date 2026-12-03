import { env } from 'cloudflare:workers'
import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as Signature from 'effect/crypto/Signature'
import { FetchHttpClient } from 'effect/http'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'
import * as HttpApiScalar from 'effect/http-api/HttpApiScalar'
import * as OpenApi from 'effect/http-api/OpenApi'
import * as HttpRouter from 'effect/http/HttpRouter'
import * as HttpServer from 'effect/http/HttpServer'
import * as Layer from 'effect/Layer'
import * as AtomRegistry from 'effect/reactivity/AtomRegistry'
import * as HtmlServer from 'effect/ui/html/HtmlServer'
import * as HtmlServerHttp from 'effect/ui/html/HtmlServerHttp'

import { LoginUseCase } from '@/application/use-cases/login.use-case'
import { RefreshUseCase } from '@/application/use-cases/refresh.use-case'
import { RegisterUseCase } from '@/application/use-cases/register.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/whoami.use-case'
import { Infrastructure } from '@/infrastructure'
import { Api } from '@/presentation/api'
import { TwoFactorHandler } from '@/presentation/handlers/2fa.handler'
import { AuthHandler } from '@/presentation/handlers/auth.handler'
import { OAuthHandler } from '@/presentation/handlers/oauth.handler'
import { PasswordHandler } from '@/presentation/handlers/password.handler'
import { SessionHandler } from '@/presentation/handlers/session.handler'
import { AuthMiddleware } from '@/presentation/middlewares/auth.middleware'
import { App } from '@/presentation/views/app'
import { AppRoute } from '@/presentation/views/routes'

import pkgJson from '../package.json' with { type: 'json' }

const appRoute = HtmlServerHttp.layerHttp(App, {
  base: import.meta.env.BASE_URL,
  routes: AppRoute,
  budget: '300 millis',
  document: (page) => {
    const clientEntry = import.meta.env.DEV
      ? '/src/presentation/views/app.client.ts'
      : '/client.js'

    return /* HTML */ `
      <!DOCTYPE html>
      <html lang="en" ${page.htmlAttributes}>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          ${page.head}
        </head>
        <body id="root" ${page.bodyAttributes}>
          ${page.html}
          <script type="application/json" id="state">
            ${HtmlServer.serializeState(page.state)}
          </script>
          <script type="module" src="${clientEntry}"></script>
        </body>
      </html>
    `
  },
})

const apiRoute = HttpApiBuilder.layer(Api, {
  openapiPath: '/openapi.json',
}).pipe(
  Layer.provide([
    AuthHandler,
    OAuthHandler,
    SessionHandler,
    PasswordHandler,
    TwoFactorHandler,
  ]),
  Layer.provide([
    LoginUseCase.layer,
    RegisterUseCase.layer,
    VerifyEmailUseCase.layer,
    WhoamiUseCase.layer,
    RefreshUseCase.layer,
    AuthMiddleware.layer,
  ]),
  Layer.provide(Infrastructure.create('drizzle'))
)

const docsRoute = HttpApiScalar.layer(
  Api.annotateMerge(
    OpenApi.annotations({
      title: env.APP_NAME,
      version: pkgJson.version,
      license: {
        name: pkgJson.licenses.at(0)?.type ?? 'MIT',
        url: pkgJson.licenses.at(0)?.url,
      },
    })
  ),
  { path: '/docs', scalar: { theme: 'kepler' } }
)

const routes = Layer.provide(Layer.mergeAll(appRoute, apiRoute, docsRoute), [
  HttpRouter.cors({
    allowedOrigins: env.CORS_ORIGIN.split(','),
    allowedHeaders: [
      'authorization',
      'b3',
      'content-type',
      'traceparent',
      'x-requested-with',
    ],
    allowedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  }),
  HttpServer.layerServices,

  Layer.provideMerge(Signature.layerWebCrypto, SecureRandom.layerWebCrypto),
  Digest.layerWebCrypto,
]).pipe(
  Layer.provide([FetchHttpClient.layer, AtomRegistry.layer]),
  Layer.provide(
    Layer.succeed(FetchHttpClient.RequestInit, { credentials: 'include' })
  )
)

const globalForHmr = globalThis as unknown as {
  __EFFECT_DISPOSE__?: () => Promise<void>
}
if (globalForHmr.__EFFECT_DISPOSE__) {
  await globalForHmr.__EFFECT_DISPOSE__()
  globalForHmr.__EFFECT_DISPOSE__ = undefined
}

const { handler, dispose } = HttpRouter.toWebHandler(routes)
globalForHmr.__EFFECT_DISPOSE__ = dispose

export default {
  fetch: (req) => handler(req, {} as never),
} satisfies ExportedHandler<Env>
