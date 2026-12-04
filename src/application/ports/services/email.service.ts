import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

export class EmailService extends Context.Service<
  EmailService,
  {
    readonly send: (opts: {
      to: string[]
      subject: string
      html: string
    }) => Effect<boolean>
  }
>()('application/ports/services/MailService') {}
