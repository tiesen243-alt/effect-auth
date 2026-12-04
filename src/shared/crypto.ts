import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Option from 'effect/Option'

const ALPHABET = 'abcdefghijklmnpqrstuvwxyz23456789'

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false

  let c = 0
  for (let i = 0; i < a.byteLength; i += 1) c |= (a[i] ?? 0) ^ (b[i] ?? 0)
  return c === 0
}

export const hashSecret = Effect.fn(function* (secret: string) {
  const digest = yield* Effect.serviceOption(Digest.Digest)

  const secretBytes = new TextEncoder().encode(secret)
  return yield* Option.match(digest, {
    onSome: (service) => service.digest(Digest.sha256, secretBytes),
    onNone: () => Effect.die('Digest is unavailable'),
  })
})

export const generateSecureString = Effect.gen(function* () {
  const secureRandom = yield* Effect.serviceOption(SecureRandom.SecureRandom)

  const bytes = yield* Option.match(secureRandom, {
    onSome: (service) => service.randomBytes(24),
    onNone: () => Effect.die('SecureRandom is unavailable'),
  })

  let id = ''
  for (const b of bytes) id += ALPHABET[b >> 3] ?? ''

  return id
})

export const generateStateOrCode = Effect.gen(function* () {
  const secureRandom = yield* Effect.serviceOption(SecureRandom.SecureRandom)

  const randomValues = yield* Option.match(secureRandom, {
    onSome: (service) => service.randomBytes(32),
    onNone: () => Effect.die('SecureRandom is unavailable'),
  })

  return Base64Url.encode(randomValues)
})

export const generateCodeChallenge = Effect.fn(function* (
  codeVerifier: string
) {
  const digest = yield* Effect.serviceOption(Digest.Digest)

  const encodedVerifier = new TextEncoder().encode(codeVerifier)
  return yield* Option.match(digest, {
    onSome: (service) =>
      Effect.map(
        service.digest(Digest.sha256, encodedVerifier),
        Base64Url.encode
      ),
    onNone: () => Effect.die('Digest is unavailable'),
  })
})
