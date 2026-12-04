import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'
import * as Hex from 'effect/encoding/Hex'

export const getBaseUrl = () => {
  if (typeof window !== 'undefined') return window.location.origin
  if (import.meta.env.VITE_APP_URL)
    return `https://${import.meta.env.VITE_APP_URL}`
  return `http://localhost:${process.env.PORT ?? 3000}`
}

export const getGravatarUrl = Effect.fn(function* (email: string) {
  const digest = yield* Digest.Digest

  const cleanedEmail = email.trim().toLowerCase()
  const encodedEmail = new TextEncoder().encode(cleanedEmail)

  const hash = yield* digest
    .digest(Digest.sha256, encodedEmail)
    .pipe(Effect.orDie)
  const hexHash = Hex.encode(hash)

  return `https://www.gravatar.com/avatar/${hexHash}?s=512&d=identicon`
})
