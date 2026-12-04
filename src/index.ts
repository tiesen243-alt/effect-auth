import { env } from 'cloudflare:workers'
import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as Signature from 'effect/crypto/Signature'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'
import * as HttpApiScalar from 'effect/http-api/HttpApiScalar'
import * as OpenApi from 'effect/http-api/OpenApi'
import * as FetchHttpClient from 'effect/http/FetchHttpClient'
import * as HttpRouter from 'effect/http/HttpRouter'
import * as HttpServer from 'effect/http/HttpServer'
import * as Layer from 'effect/Layer'
import * as HtmlServerHttp from 'effect/ui/html/HtmlServerHttp'

import { ApplicationModule } from '@/application/application.module'
import { Infrastructure } from '@/infrastructure/infrastructure.module'
import { Api } from '@/presentation/api'
import { ApiClient } from '@/presentation/api/index.client'
import { PresentationModule } from '@/presentation/presentation.module'
import { App, document } from '@/presentation/views/app'
import { AppRoute } from '@/presentation/views/routes'

import { version, licenses } from '../package.json' with { type: 'json' }

const appRoute = HtmlServerHttp.layerHttp(App, {
  base: import.meta.env.BASE_URL,
  routes: AppRoute,
  budget: '300 millis',
  document,
})

const apiRoute = HttpApiBuilder.layer(Api, {
  openapiPath: '/api/openapi.json',
}).pipe(
  Layer.provide(PresentationModule.create()),
  Layer.provide(ApplicationModule.create()),
  Layer.provide(Infrastructure.create('drizzle'))
)

const docsRoute = HttpApiScalar.layer(
  Api.annotateMerge(
    OpenApi.annotations({
      title: env.VITE_APP_NAME,
      version,
      license: {
        name: licenses.at(0)?.type ?? 'MIT',
        url: licenses.at(0)?.url,
      },
    })
  ),
  { path: '/api/docs', scalar: { theme: 'kepler' } }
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

  Signature.layerWebCrypto,
  Digest.layerWebCrypto,

  ApiClient.layer,
]).pipe(
  Layer.provide([FetchHttpClient.layer, SecureRandom.layerWebCrypto]),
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

const { handler, dispose } = HttpRouter.toWebHandler(routes, {
  disableLogger: import.meta.env.PROD,
})
globalForHmr.__EFFECT_DISPOSE__ = dispose

export default {
  fetch: (req) => handler(req, {} as never),
} satisfies ExportedHandler<Env>
