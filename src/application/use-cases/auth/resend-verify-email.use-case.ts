import { renderEmail } from '@emails/utils'
import * as Context from 'effect/Context'
import * as Digest from 'effect/crypto/Digest'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as DateTime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Layer from 'effect/Layer'

import type { ResendVerifyEmailDto } from '@/application/dtos/auth/resend-verify-email.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import type { EmailSendError } from '@/domain/errors/email.error'

import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { EmailService } from '@/application/ports/services/email.service'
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

    const secureRandom = yield* SecureRandom.SecureRandom
    const digest = yield* Digest.Digest

    return {
      execute: Effect.fn(function* (input) {
        const { email } = input

        yield* challengeService.verify(input.challenge)

        const result = yield* verificationRepository.findByEmail(email)
        if (!result) return null

        let { username, verification } = result

        const tokenRaw = yield* secureRandom.randomBytes(32)
        const token = yield* digest.digest(Digest.sha256, tokenRaw)

        const now = yield* DateTime.now
        const expiresAt = DateTime.toDate(DateTime.add(now, { minutes: 5 }))

        verification = verification.update({ token, expiresAt })
        yield* verificationRepository.save(verification)

        const tokenString = Base64Url.encode(tokenRaw)
        const verifyUrl = new URL('/auth/verify', getBaseUrl())
        verifyUrl.searchParams.set('token', `${verification.id}.${tokenString}`)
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
