import type { ResetPasswordData } from '@emails/templates/reset-password.template'
import type { VerifyEmailData } from '@emails/templates/verify.template'
import type { WelcomeEmailData } from '@emails/templates/welcome.template'
import type * as Effect from 'effect/Effect'

import { renderResetPasswordEmail } from '@emails/templates/reset-password.template'
import { renderVerifyEmail } from '@emails/templates/verify.template'
import { renderWelcomeEmail } from '@emails/templates/welcome.template'

interface EmailTemplateMap {
  welcome: WelcomeEmailData
  verify: VerifyEmailData
  resetPassword: ResetPasswordData
}

const renderers = {
  welcome: renderWelcomeEmail,
  verify: renderVerifyEmail,
  resetPassword: renderResetPasswordEmail,
} satisfies {
  [K in keyof EmailTemplateMap]: (data: EmailTemplateMap[K]) => Effect.Effect<{
    subject: string
    html: string
  }>
}

type EmailTemplate = keyof EmailTemplateMap

type RenderEmailOptions = {
  [K in EmailTemplate]: {
    template: K
    data: EmailTemplateMap[K]
  }
}[EmailTemplate]

export const renderEmail = (options: RenderEmailOptions) => {
  const renderer = renderers[options.template] as (
    data: EmailTemplateMap[typeof options.template]
  ) => Effect.Effect<{
    subject: string
    html: string
  }>

  return renderer(options.data)
}
