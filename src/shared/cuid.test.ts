import { describe, expect, it } from '@effect/vitest'
import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'

import { createId } from '@/shared/cuid'

const TestLayer = Digest.layerWebCrypto

describe('Cuid', () => {
  it.effect('generates a CUID', () =>
    Effect.gen(function* () {
      const cuid = yield* createId

      expect(cuid).toBeTypeOf('string')
      expect(cuid).toHaveLength(24)
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect('starts with a lowercase letter', () =>
    Effect.gen(function* () {
      const cuid = yield* createId

      expect(cuid[0]).toMatch(/^[a-z]$/u)
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect('contains only base36 characters', () =>
    Effect.gen(function* () {
      const cuid = yield* createId

      expect(cuid).toMatch(/^[a-z0-9]+$/u)
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect('generates unique IDs', () =>
    Effect.gen(function* () {
      const first = yield* createId
      const second = yield* createId

      expect(first).not.toBe(second)
    }).pipe(Effect.provide(TestLayer))
  )

  it.effect('generates multiple unique IDs', () =>
    Effect.gen(function* () {
      const ids = yield* Effect.all(
        Array.from({ length: 100 }, () => createId),
        { concurrency: 'unbounded' }
      )

      expect(new Set(ids).size).toBe(ids.length)
    }).pipe(Effect.provide(TestLayer))
  )
})
