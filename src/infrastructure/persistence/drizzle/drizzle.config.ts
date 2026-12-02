// oxlint-disable typescript/no-unsafe-member-access

import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './src/infrastructure/persistence/drizzle/drizzle.schema.ts',
  out: './src/infrastructure/persistence/drizzle/migrations',
})
