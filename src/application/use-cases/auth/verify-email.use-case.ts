import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'
import type { InvalidVerificationToken } from '@/domain/errors/auth.error'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'

import { UserRepository } from '@/application/ports/repositories/user.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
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
    const verificationTokenService = yield* VerificationTokenService

    return {
      execute: Effect.fn(function* (input) {
        const { token, challenge } = input

        yield* challengeService.verify(challenge, 'verify-email')

        const { user, verification } = yield* verificationTokenService.verify(
          token,
          'verify_email'
        )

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
