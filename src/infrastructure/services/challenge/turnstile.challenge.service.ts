import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HttpClient from 'effect/http/HttpClient'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as HttpClientResponse from 'effect/http/HttpClientResponse'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'

import { ChallengeService } from '@/application/ports/services/challenge.service'
import { InvalidChallengeToken } from '@/domain/errors/challenge.error'

export const TurnstileChallengeService = Layer.effect(
  ChallengeService,
  Effect.gen(function* () {
    const httpClient = yield* HttpClient.HttpClient

    return ChallengeService.of({
      verify: Effect.fn(function* (_token, action) {
        const token = Redacted.value(_token)

        const request = yield* HttpClientRequest.post(
          'https://challenges.cloudflare.com/turnstile/v0/siteverify'
        ).pipe(
          HttpClientRequest.acceptJson,
          HttpClientRequest.bodyJson({
            secret: env.TURNSTILE_SECRET_KEY,
            response: token,
          }),
          Effect.mapError(() => new InvalidChallengeToken())
        )

        const response = yield* httpClient.execute(request).pipe(
          Effect.timeout('10 seconds'),
          Effect.flatMap(HttpClientResponse.filterStatusOk),
          Effect.flatMap(HttpClientResponse.schemaBodyJson(TurnstileResponse)),
          Effect.mapError(() => new InvalidChallengeToken())
        )

        if (!response.success)
          return yield* Effect.fail(new InvalidChallengeToken())

        if (action && response.action !== action)
          return yield* Effect.fail(new InvalidChallengeToken())
      }),
    })
  })
)

const TurnstileResponse = Schema.Struct({
  success: Schema.Boolean,
  hostname: Schema.optional(Schema.String),
  action: Schema.optional(Schema.String),
  'error-codes': Schema.optional(Schema.Array(Schema.String)),
})
