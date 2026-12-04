import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

import type { EmailSendError } from '@/domain/errors/email.error'

export class EmailService extends Context.Service<
  EmailService,
  {
    readonly send: (opts: {
      to: string[]
      subject: string
      html: string
    }) => Effect<void, EmailSendError>
  }
>()('application/ports/services/EmailService') {}
