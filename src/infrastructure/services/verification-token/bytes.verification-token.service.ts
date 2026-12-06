import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as DateTime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'

import type { VerificationId } from '@/domain/entities/verification.entity'

import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
import { InvalidVerificationToken } from '@/domain/errors/auth.error'
import { constantTimeEqual } from '@/shared/crypto'

export const BytesVerificationTokenService = Layer.effect(
  VerificationTokenService,
  Effect.gen(function* () {
    const verificationRepository = yield* VerificationRepository

    const secureRandom = yield* SecureRandom.SecureRandom
    const digest = yield* Digest.Digest

    return {
      generate: (expiresInMinutes = 5) =>
        Effect.gen(function* () {
          const raw = yield* secureRandom.randomBytes(32)
          const hash = yield* digest.digest(Digest.sha256, raw)

          const now = yield* DateTime.now
          const expiresAt = DateTime.toDate(
            DateTime.add(now, { minutes: expiresInMinutes })
          )

          return {
            secret: Base64Url.encode(raw),
            hash,
            expiresAt,
          }
        }),

      verify: (token, type) =>
        Effect.gen(function* () {
          const [id, secret] = Redacted.value(token).split('.')
          if (!id || !secret)
            return yield* Effect.fail(new InvalidVerificationToken())

          const decoded = Base64Url.decode(secret)
          if (decoded._tag === 'Failure')
            return yield* Effect.fail(new InvalidVerificationToken())

          const result = yield* verificationRepository.findWithUser(
            id as VerificationId
          )
          if (!result) return yield* Effect.fail(new InvalidVerificationToken())

          const { verification, user } = result
          if (verification.type !== type)
            return yield* Effect.fail(new InvalidVerificationToken())

          const now = yield* DateTime.now
          const expiresAt = DateTime.fromDateUnsafe(verification.expiresAt)
          if (DateTime.isGreaterThanOrEqualTo(now, expiresAt))
            return yield* Effect.fail(new InvalidVerificationToken())

          const hash = yield* digest.digest(Digest.sha256, decoded.success)
          const valid = constantTimeEqual(verification.token, hash)
          if (!valid) return yield* Effect.fail(new InvalidVerificationToken())

          return { verification, user }
        }),
    }
  })
)
