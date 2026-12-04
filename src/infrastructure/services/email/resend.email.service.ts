import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HttpClient from 'effect/http/HttpClient'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as Layer from 'effect/Layer'

import { EmailService } from '@/application/ports/services/email.service'

export const ResendEmailService = Layer.effect(
  EmailService,
  Effect.gen(function* () {
    const httpClient = yield* HttpClient.HttpClient

    return {
      send: Effect.fn(function* ({ to, subject, html }) {
        const request = yield* HttpClientRequest.post(
          'https://api.resend.com/emails'
        ).pipe(
          HttpClientRequest.setHeader(
            'Authorization',
            `Bearer ${env.RESEND_API_KEY}`
          ),
          HttpClientRequest.acceptJson,
          HttpClientRequest.bodyJson({
            from: env.EMAIL_FROM,
            to,
            subject,
            html,
          }),
          Effect.orDie
        )

        const response = yield* httpClient.execute(request).pipe(Effect.orDie)

        return yield* response.json.pipe(
          Effect.map(() => true),
          Effect.catch(() => Effect.succeed(false))
        )
      }),
    }
  })
)
