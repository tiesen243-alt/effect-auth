import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite-plus'

import fmt from './oxfmt.config'
import lint from './oxlint.config'

export default defineConfig({
  plugins: [cloudflare()],
  resolve: { tsconfigPaths: true },
  server: { port: 3000 },

  staged: { '*': 'vp check --fix' },
  run: { cache: true },
  fmt,
  lint,
})
