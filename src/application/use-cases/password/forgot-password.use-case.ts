import { renderEmail } from '@emails/utils'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ForgotPasswordDto } from '@/application/dtos/password/forgot-password.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import type { EmailSendError } from '@/domain/errors/email.error'

import { UserRepository } from '@/application/ports/repositories/user.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { EmailService } from '@/application/ports/services/email.service'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
import { Verification } from '@/domain/entities/verification.entity'
import { getBaseUrl } from '@/shared/utils'

export class ForgotPasswordUseCase extends Context.Service<
  ForgotPasswordUseCase,
  {
    readonly execute: (
      input: ForgotPasswordDto.Input
    ) => Effect.Effect<
      ForgotPasswordDto.Output,
      InvalidChallengeToken | EmailSendError
    >
  }
>()('application/use-cases/auth/ForgotPasswordUseCase', {
  make: Effect.gen(function* () {
    const userRepository = yield* UserRepository
    const verificationRepository = yield* VerificationRepository

    const challengeService = yield* ChallengeService
    const emailService = yield* EmailService
    const verificationTokenService = yield* VerificationTokenService

    return {
      execute: Effect.fn(function* (input) {
        const { email, challenge } = input

        yield* challengeService.verify(challenge, 'forgot-password')

        const [user] = yield* userRepository.findMany({
          where: { email },
          limit: 1,
        })
        if (!user) return null

        const generated = yield* verificationTokenService.generate(5)

        const verification = yield* Verification.create({
          userId: user.id,
          type: 'reset_password',
          token: generated.hash,
          expiresAt: generated.expiresAt,
        })
        yield* verificationRepository.save(verification)

        const resetUrl = new URL('/auth/reset-password', getBaseUrl())
        resetUrl.searchParams.set(
          'token',
          `${verification.id}.${generated.secret}`
        )

        const emailTemplate = yield* renderEmail({
          template: 'resetPassword',
          data: { username: user.username, resetUrl: resetUrl.toString() },
        })
        yield* emailService.send({
          to: [user.email],
          ...emailTemplate,
        })

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
