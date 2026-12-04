// oxlint-disable typescript/no-inferrable-types

import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Random from 'effect/Random'

import type { Cuid2 } from '@/shared/schema'

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'
const BIG_LENGTH = 32
const DEFAULT_LENGTH = 24
const INITIAL_COUNT_MAX = 476782367

const createEntropy = Effect.fn(function* (length: number = 4) {
  const chars = new Array<string>(length)

  for (let i = 0; i < length; i++) {
    const rand = yield* Random.next
    chars[i] = Math.floor(rand * 36).toString(36)
  }

  return chars.join('')
})

const bufToBigInt = (buf: Uint8Array): bigint => {
  let value = 0n
  for (const byte of buf) value = (value << 8n) | BigInt(byte)
  return value
}

export const hash = Effect.fn(function* (input: string) {
  const digest = yield* Effect.serviceOption(Digest.Digest)
  const encoder = new TextEncoder()

  return yield* Option.match(digest, {
    onSome: (service) =>
      Effect.map(
        service.digest(Digest.sha512, encoder.encode(input)),
        (hashed) => bufToBigInt(hashed).toString(36).slice(1)
      ),
    onNone: () => Effect.die('Digest is unavailable'),
  })
})

const createFingerprint = Effect.fn(function* ({
  globalObj = typeof global !== 'undefined' ? global : {},
}: Readonly<{ globalObj?: Record<string, unknown> }> = {}) {
  const globals = Object.keys(globalObj).join('')
  const entropy = yield* createEntropy(BIG_LENGTH)

  return (yield* hash(`${globals}${entropy}`)).slice(0, BIG_LENGTH)
})

export const createId = Effect.gen(function* () {
  const fingerprint = yield* createFingerprint()
  const rand = yield* Random.next

  const firstLetter = ALPHABET.charAt(
    Math.floor((yield* Random.next) * ALPHABET.length)
  )

  const time = Date.now().toString(36)
  const count = Math.floor(rand * INITIAL_COUNT_MAX).toString(36)
  const salt = yield* createEntropy(DEFAULT_LENGTH)

  const hashInput = time + salt + count + fingerprint
  const hashed = yield* hash(hashInput)

  return (firstLetter + hashed.slice(1, DEFAULT_LENGTH)) as Cuid2
})
