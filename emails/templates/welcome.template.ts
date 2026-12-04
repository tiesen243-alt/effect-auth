import { EmailLayout } from '@emails/layout'
import { env } from 'cloudflare:workers'
import * as Effect from 'effect/Effect'
import * as HtmlServer from 'effect/ui/html/HtmlServer'

export interface WelcomeEmailData {
  username: string
  verifyUrl: string
}

export const renderWelcomeEmail = (data: WelcomeEmailData) =>
  Effect.gen(function* () {
    const appName = env.VITE_APP_NAME

    const rendered = yield* HtmlServer.renderToHtml(EmailLayout, {
      appName,
      preheader: 'Welcome aboard! Verify your email to get started.',
      title: `Welcome aboard, ${data.username}!`,
      greeting: `Thanks for joining ${appName}. We're excited to have you here.`,
      description: 'Before you get started, please verify your email address.',
      actionLabel: 'Verify email address',
      actionUrl: data.verifyUrl,
      note: "If you didn't create an account, you can safely ignore this email.",
    })

    return {
      subject: `Welcome to ${appName} — Verify your email`,
      html: `<!doctype html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="color-scheme" content="light" />
            <title>Welcome to ${appName}</title>
          </head>
          <body style="margin:0;padding:0">
            ${rendered.html}
          </body>
        </html>`,
    }
  })
