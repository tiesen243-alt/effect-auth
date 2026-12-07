import type { Cookie } from 'effect/http/Cookies'

export const ACCESS_TOKEN_COOKIE = 'auth.access_token'
export const REFRESH_TOKEN_COOKIE = 'auth.refresh_token'

export const OAUTH_STATE_COOKIE = 'oauth.state'
export const OAUTH_CODE_COOKIE = 'oauth.code'
export const OAUTH_REDIRECT_COOKIE = 'oauth.redirect'
export const OAUTH_LINK_COOKIE = 'oauth.link'

export const COOKIE_OPTIONS = {
  path: '/',
  httpOnly: true,
  sameSite: import.meta.env.PROD ? 'none' : 'lax',
  secure: import.meta.env.PROD,
  partitioned: import.meta.env.PROD,
} satisfies Cookie['options']
