import type { VerifyEmailData } from '@emails/templates/verify.template'
import type { WelcomeEmailData } from '@emails/templates/welcome.template'
import type * as Effect from 'effect/Effect'

import { renderVerifyEmail } from '@emails/templates/verify.template'
import { renderWelcomeEmail } from '@emails/templates/welcome.template'

interface EmailTemplateMap {
  welcome: WelcomeEmailData
  verify: VerifyEmailData
}

const renderers = {
  welcome: renderWelcomeEmail,
  verify: renderVerifyEmail,
} satisfies {
  [K in keyof EmailTemplateMap]: (data: EmailTemplateMap[K]) => Effect.Effect<{
    subject: string
    html: string
  }>
}

export type EmailTemplate = keyof EmailTemplateMap

export const renderEmail = <T extends EmailTemplate>(options: {
  template: T
  data: EmailTemplateMap[T]
}) => {
  const renderer = renderers[options.template]
  return renderer(options.data)
}
