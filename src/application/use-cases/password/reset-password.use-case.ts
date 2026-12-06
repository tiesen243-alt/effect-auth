import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ResetPasswordDto } from '@/application/dtos/password/reset-password.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { PasswordService } from '@/application/ports/services/password.service'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
import { InvalidVerificationToken } from '@/domain/errors/auth.error'
import { withTransaction } from '@/shared/transaction'

export class ResetPasswordUseCase extends Context.Service<
  ResetPasswordUseCase,
  {
    readonly execute: (
      input: ResetPasswordDto.Input
    ) => Effect.Effect<
      ResetPasswordDto.Output,
      InvalidChallengeToken | InvalidVerificationToken
    >
  }
>()('application/use-cases/auth/ResetPasswordUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository
    const verificationRepository = yield* VerificationRepository

    const challengeService = yield* ChallengeService
    const passwordService = yield* PasswordService
    const verificationTokenService = yield* VerificationTokenService

    return {
      execute: Effect.fn(function* (input) {
        const { token, password, challenge } = input

        yield* challengeService.verify(challenge, 'reset-password')

        const { user, verification } = yield* verificationTokenService.verify(
          token,
          'reset_password'
        )

        let [account] = yield* accountRepository.findMany({
          where: { provider: 'credentials', providerId: user.id },
          limit: 1,
        })
        if (!account) return yield* Effect.fail(new InvalidVerificationToken())

        const hashedPassword = yield* passwordService.hash(password)
        account = account.update({
          password: hashedPassword,
        })

        yield* Effect.gen(function* () {
          yield* accountRepository.save(account)
          yield* verificationRepository.delete(verification)
        }).pipe(withTransaction)

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
