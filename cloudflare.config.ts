import type { CloudflareConfig } from 'cf/config'

import { bindings } from 'cf/config'

import * as entrypoint from './src/index' with { type: 'cf-worker' }

export default {
  worker: {
    name: 'effect-auth',
    compatibilityDate: '2026-11-27',
    observability: { enabled: true },
    entrypoint,
    env: {
      DB: bindings.d1({
        id: '98130500-b60e-4a4a-8f35-f06904d2255b',
        name: 'yuurei-auth-db',
      }),

      APP_NAME: bindings.secret(),
      PRIVATE_KEY_PEM: bindings.secret(),
      PUBLIC_KEY_PEM: bindings.secret(),
    },
  },
} satisfies CloudflareConfig
