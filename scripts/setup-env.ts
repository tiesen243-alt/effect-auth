import { writeFileSync } from 'node:fs'

const keys = [
  'VITE_APP_NAME',
  'VITE_APP_URL',
  'CORS_ORIGIN',

  'PRIVATE_KEY_PEM',
  'PUBLIC_KEY_PEM',

  'EMAIL_FROM',
  'RESEND_API_KEY',

  'TURNSTILE_SECRET_KEY',
  'VITE_TURNSTILE_SITE_KEY',

  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
]

const missing = keys.filter((key) => !process.env[key]?.trim())
if (missing.length)
  throw new Error(`Missing deployment secrets: ${missing.join(', ')}`)

const lines = keys.map((key) => {
  let value = process.env[key]
  if (!value) return ''

  if (key.endsWith('_PEM'))
    value = value.replace(/\\n/gu, '\n').replace(/\r\n/gu, '\n').trim()

  return `${key}=${JSON.stringify(value)}`
})

writeFileSync('.env.deploy', `${lines.join('\n')}\n`, { mode: 0o600 })
