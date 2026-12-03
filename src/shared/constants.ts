import type { Cookie } from 'effect/http/Cookies'

export const ACCESS_TOKEN_COOKIE = 'auth.access_token'
export const REFRESH_TOKEN_COOKIE = 'auth.refresh_token'

export const COOKIE_OPTIONS = {
  path: '/',
  httpOnly: true,
  sameSite: import.meta.env.PROD ? 'none' : 'lax',
  secure: import.meta.env.PROD,
  partitioned: import.meta.env.PROD,
} satisfies Cookie['options']
