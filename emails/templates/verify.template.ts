import { EmailLayout } from '@emails/layout'
import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HtmlServer from 'effect/ui/html/HtmlServer'

export interface VerifyEmailData {
  username: string
  verifyUrl: string
}

export const renderVerifyEmail = (data: VerifyEmailData) =>
  Effect.gen(function* () {
    const appName = env.VITE_APP_NAME

    const rendered = yield* HtmlServer.renderToHtml(EmailLayout, {
      appName,
      preheader: 'Your new email verification link is ready.',
      title: 'Verify your email address',
      greeting: `Hi ${data.username},`,
      description:
        `You requested a new verification link for your ${appName} account. ` +
        'Click the button below to verify your email address.',
      actionLabel: 'Verify email address',
      actionUrl: data.verifyUrl,
      note: "If you didn't request a new verification link, you can safely ignore this email.",
    })

    return {
      subject: `Verify your email address — ${appName}`,
      html: `<!doctype html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="color-scheme" content="light" />
            <title>Verify your email address</title>
          </head>
          <body style="margin:0;padding:0">
            ${rendered.html}
          </body>
        </html>`,
    }
  })
