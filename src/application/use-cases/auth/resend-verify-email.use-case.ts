import { renderEmail } from '@emails/utils'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ResendVerifyEmailDto } from '@/application/dtos/auth/resend-verify-email.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import type { EmailSendError } from '@/domain/errors/email.error'

import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { EmailService } from '@/application/ports/services/email.service'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
import { getBaseUrl } from '@/shared/utils'

export class ResendVerifyEmailUseCase extends Context.Service<
  ResendVerifyEmailUseCase,
  {
    readonly execute: (
      input: ResendVerifyEmailDto.Input
    ) => Effect.Effect<
      ResendVerifyEmailDto.Output,
      InvalidChallengeToken | EmailSendError
    >
  }
>()('application/use-cases/auth/ResendVerifyEmailUseCase', {
  make: Effect.gen(function* () {
    const verificationRepository = yield* VerificationRepository

    const challengeService = yield* ChallengeService
    const emailService = yield* EmailService
    const verificationTokenService = yield* VerificationTokenService

    return {
      execute: Effect.fn(function* (input) {
        const { email, challenge } = input

        yield* challengeService.verify(challenge)

        const result = yield* verificationRepository.findByEmail(email)
        if (!result) return null

        let { username, verification } = result

        const generated = yield* verificationTokenService.generate(5)

        verification = verification.update({
          token: generated.hash,
          expiresAt: generated.expiresAt,
        })
        yield* verificationRepository.save(verification)

        const verifyUrl = new URL('/auth/verify', getBaseUrl())
        verifyUrl.searchParams.set(
          'token',
          `${verification.id}.${generated.secret}`
        )
        const emailTemplate = yield* renderEmail({
          template: 'verify',
          data: { username, verifyUrl: verifyUrl.toString() },
        })

        yield* emailService.send({ to: [email], ...emailTemplate })

        return null satisfies ResendVerifyEmailDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
