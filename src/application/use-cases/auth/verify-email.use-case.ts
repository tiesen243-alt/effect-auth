import * as Context from 'effect/Context'
import * as Digest from 'effect/crypto/Digest'
import * as Datetime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'

import type { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'

import { UserRepository } from '@/application/ports/repositories/user.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { InvalidVerificationToken } from '@/domain/errors/auth.error'
import { constantTimeEqual } from '@/shared/crypto'
import { withTransaction } from '@/shared/transaction'

export class VerifyEmailUseCase extends Context.Service<
  VerifyEmailUseCase,
  {
    readonly execute: (
      input: VerifyEmailDto.Input
    ) => Effect.Effect<
      VerifyEmailDto.Output,
      InvalidChallengeToken | InvalidVerificationToken
    >
  }
>()('application/use-cases/auth/VerifyEmailUseCase', {
  make: Effect.gen(function* () {
    const verificationRepository = yield* VerificationRepository
    const userRepository = yield* UserRepository

    const challengeService = yield* ChallengeService

    const digest = yield* Digest.Digest

    return {
      execute: Effect.fn(function* (input) {
        yield* challengeService.verify(input.challenge, 'verify-email')

        const [id, secret] = Redacted.value(input.token).split('.')
        if (!id || !secret)
          return yield* Effect.fail(new InvalidVerificationToken())

        const tokenRes = Base64Url.decode(secret)
        if (tokenRes._tag === 'Failure')
          return yield* Effect.fail(new InvalidVerificationToken())

        const result = yield* verificationRepository.findWithUser(id as never)
        if (!result) return yield* Effect.fail(new InvalidVerificationToken())
        const { verification, user } = result

        const now = yield* Datetime.now
        const expiresAt = Datetime.fromDateUnsafe(verification.expiresAt)
        if (Datetime.isGreaterThanOrEqualTo(now, expiresAt))
          return yield* Effect.fail(new InvalidVerificationToken())

        const tokenHash = yield* digest.digest(Digest.sha256, tokenRes.success)
        const isValid = constantTimeEqual(verification.token, tokenHash)
        if (!isValid) return yield* Effect.fail(new InvalidVerificationToken())

        const updatedUser = user.update({
          status: 'active',
          verifiedAt: new Date(),
        })

        yield* Effect.gen(function* () {
          yield* userRepository.save(updatedUser)
          yield* verificationRepository.delete(verification)
        }).pipe(withTransaction)

        return null satisfies VerifyEmailDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
