import type { CloudflareConfig } from 'cf/config'

import { bindings } from 'cf/config'

import * as entrypoint from './src/index' with { type: 'cf-worker' }

export default {
  worker: {
    name: 'effect-auth',
    compatibilityDate: '2026-11-27',
    observability: { enabled: true },
    cache: { enabled: true },
    entrypoint,
    env: {
      DB: bindings.d1({
        id: '1ae26301-fb49-478f-b088-55b8b9d72aa7',
        name: 'yuurei-db',
      }),
      EMAIL: bindings.sendEmail(),

      VITE_APP_NAME: bindings.secret(),
      VITE_APP_URL: bindings.secret(),
      CORS_ORIGIN: bindings.secret(),

      PRIVATE_KEY_PEM: bindings.secret(),
      PUBLIC_KEY_PEM: bindings.secret(),

      EMAIL_FROM: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),

      TURNSTILE_SECRET_KEY: bindings.secret(),
      VITE_TURNSTILE_SITE_KEY: bindings.secret(),

      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
    },
  },
} satisfies CloudflareConfig
