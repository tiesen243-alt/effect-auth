import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'
import * as Hex from 'effect/encoding/Hex'
import * as Option from 'effect/Option'

export const getBaseUrl = () => {
  if (typeof window !== 'undefined') return window.location.origin

  const protocal = import.meta.env.PROD ? 'https' : 'http'
  if (import.meta.env.VITE_APP_URL)
    return `${protocal}://${import.meta.env.VITE_APP_URL}`
  return `${protocal}://localhost:${process.env.PORT ?? 3000}`
}

export const getGravatarUrl = Effect.fn(function* (email: string) {
  const digest = yield* Effect.serviceOption(Digest.Digest)

  const cleanedEmail = email.trim().toLowerCase()
  const encodedEmail = new TextEncoder().encode(cleanedEmail)

  const hash = yield* Option.match(digest, {
    onSome: (service) =>
      Effect.map(service.digest(Digest.sha256, encodedEmail), Hex.encode),
    onNone: () => Effect.die('Digest is unavailable'),
  })

  return `https://www.gravatar.com/avatar/${hash}?s=512&d=identicon`
})
