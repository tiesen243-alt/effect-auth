import { env } from 'cloudflare:workers'
import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as Signature from 'effect/crypto/Signature'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'
import * as HttpApiScalar from 'effect/http-api/HttpApiScalar'
import * as OpenApi from 'effect/http-api/OpenApi'
import * as HttpRouter from 'effect/http/HttpRouter'
import * as HttpServer from 'effect/http/HttpServer'
import * as Layer from 'effect/Layer'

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

import pkgJson from '../package.json' with { type: 'json' }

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

const routes = Layer.provide(Layer.merge(apiRoute, docsRoute), [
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

  Signature.layerWebCrypto,
  Digest.layerWebCrypto,
]).pipe(Layer.provide(SecureRandom.layerWebCrypto))

const { handler } = HttpRouter.toWebHandler(routes)

export default {
  fetch: (req) => handler(req, {} as never),
} satisfies ExportedHandler<Env>
