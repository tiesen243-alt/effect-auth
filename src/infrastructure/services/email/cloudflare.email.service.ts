import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import { EmailService } from '@/application/ports/services/email.service'
import { EmailSendError } from '@/domain/errors/email.error'

export const CloudflareEmailService = Layer.succeed(EmailService, {
  send: ({ to, subject, html }) =>
    Effect.tryPromise({
      try: () => env.EMAIL.send({ from: env.EMAIL_FROM, to, subject, html }),
      catch: () => new EmailSendError(),
    }),
})
