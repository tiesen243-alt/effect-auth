import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Function from 'effect/Function'
import * as HttpApiClient from 'effect/http-api/HttpApiClient'
import * as HttpApiMiddleware from 'effect/http-api/HttpApiMiddleware'
import * as HttpClient from 'effect/http/HttpClient'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as Layer from 'effect/Layer'
import * as Schedule from 'effect/Schedule'

import { Api } from '@/presentation/api'
import { AuthMiddleware } from '@/presentation/http/middleware/auth.middleware'

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return window.location.origin
  return `http://localhost:${process.env.PORT ?? 3000}`
}

export class ApiClient extends Context.Service<
  ApiClient,
  HttpApiClient.ForApi<typeof Api>
>()('presentation/api/ApiClient', {
  make: HttpApiClient.make(Api, {
    transformClient: (client) =>
      client.pipe(
        HttpClient.mapRequest(
          Function.flow(
            HttpClientRequest.prependUrl(getBaseUrl()),
            HttpClientRequest.acceptJson
          )
        ),

        HttpClient.transformResponse(
          Effect.fn(function* (httpEffect) {
            let response = yield* httpEffect

            if (response.status === 401) {
              const res = yield* Effect.promise((signal) =>
                fetch(`${getBaseUrl()}/api/auth/refresh`, {
                  credentials: 'include',
                  method: 'POST',
                  signal,
                })
              )

              if (res.ok) response = yield* httpEffect
            }

            return response
          })
        ),

        HttpClient.retryTransient({
          times: 3,
          schedule: Schedule.exponential('100 millis'),
        })
      ),
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make).pipe(
    Layer.provide(
      HttpApiMiddleware.layerClient(AuthMiddleware, ({ next, request }) =>
        next(request)
      )
    )
  )
}
