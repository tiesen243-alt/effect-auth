import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, lazyPlugins } from 'vite-plus'

import fmt from './oxfmt.config'
import lint from './oxlint.config'

export default defineConfig({
  plugins: lazyPlugins(() => [cloudflare(), tailwindcss()]),
  resolve: { tsconfigPaths: true },
  server: { port: 3000 },

  optimizeDeps: { exclude: ['effect', '@effect/sql-d1'] },
  environments: {
    client: {
      build: {
        rollupOptions: {
          input: './src/presentation/views/app.client.ts',
          output: { entryFileNames: 'client.js' },
        },
      },
    },
  },

  staged: { '*': 'vp check --fix' },
  run: { cache: true },
  fmt,
  lint,
})
