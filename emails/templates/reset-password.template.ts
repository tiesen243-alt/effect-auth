import { EmailLayout } from '@emails/layout'
import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HtmlServer from 'effect/ui/html/HtmlServer'

export interface ResetPasswordData {
  username: string
  resetUrl: string
}

export const renderResetPasswordEmail = (data: ResetPasswordData) =>
  Effect.gen(function* () {
    const appName = env.VITE_APP_NAME

    const rendered = yield* HtmlServer.renderToHtml(EmailLayout, {
      appName,
      preheader: 'Your password reset link is ready.',
      title: 'Reset your password',
      greeting: `Hi ${data.username},`,
      description:
        `You requested a password reset for your ${appName} account. ` +
        'Click the button below to reset your password.',
      actionLabel: 'Reset password',
      actionUrl: data.resetUrl,
      note: "If you didn't request a password reset, you can safely ignore this email.",
    })

    return {
      subject: `Reset your password — ${appName}`,
      html: `<!doctype html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="color-scheme" content="light" />
            <title>Reset your password</title>
          </head>
          <body style="margin:0;padding:0">
            ${rendered.html}
          </body>
        </html>`,
    }
  })
