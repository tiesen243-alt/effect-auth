import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HttpClient from 'effect/http/HttpClient'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as HttpClientResponse from 'effect/http/HttpClientResponse'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'

import { EmailService } from '@/application/ports/services/email.service'
import { EmailSendError } from '@/domain/errors/email.error'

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
          Effect.mapError(() => new EmailSendError())
        )

        const response = yield* httpClient.execute(request).pipe(
          Effect.timeout('10 seconds'),
          Effect.flatMap(HttpClientResponse.filterStatusOk),
          Effect.flatMap(HttpClientResponse.schemaBodyJson(ResendResponse)),
          Effect.mapError(() => new EmailSendError())
        )

        if (!response.id) return yield* Effect.fail(new EmailSendError())
      }),
    }
  })
)

const ResendResponse = Schema.Struct({
  id: Schema.optional(Schema.String),
})
