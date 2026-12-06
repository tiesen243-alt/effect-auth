import { renderEmail } from '@emails/utils'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { RegisterDto } from '@/application/dtos/auth/register.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import type { EmailSendError } from '@/domain/errors/email.error'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { UserRepository } from '@/application/ports/repositories/user.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { EmailService } from '@/application/ports/services/email.service'
import { PasswordService } from '@/application/ports/services/password.service'
import { VerificationTokenService } from '@/application/ports/services/verification-token.service'
import { Account } from '@/domain/entities/account.entity'
import { User } from '@/domain/entities/user.entity'
import { Verification } from '@/domain/entities/verification.entity'
import { UserAlreadyExits } from '@/domain/errors/auth.error'
import { withTransaction } from '@/shared/transaction'
import { getBaseUrl, getGravatarUrl } from '@/shared/utils'

export class RegisterUseCase extends Context.Service<
  RegisterUseCase,
  {
    readonly execute: (
      input: RegisterDto.Input
    ) => Effect.Effect<
      RegisterDto.Output,
      InvalidChallengeToken | UserAlreadyExits | EmailSendError
    >
  }
>()('application/use-cases/auth/RegisterUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository
    const userRepository = yield* UserRepository
    const verificationRepository = yield* VerificationRepository

    const challengeService = yield* ChallengeService
    const passwordService = yield* PasswordService
    const emailService = yield* EmailService
    const verificationTokenService = yield* VerificationTokenService

    return {
      execute: Effect.fn(function* (input) {
        const { email, username, password, challenge } = input

        yield* challengeService.verify(challenge, 'register')

        const [user] = yield* userRepository.findMany({
          where: { email: { eq: email }, username },
        })
        if (user) return yield* Effect.fail(new UserAlreadyExits())

        const image = yield* getGravatarUrl(email)
        const newUser = yield* User.create({
          email,
          username,
          image,
          verifiedAt: null,
        })

        const hashedPassword = yield* passwordService.hash(password)
        const newAccount = yield* Account.create({
          provider: 'credentials',
          providerId: newUser.id,
          userId: newUser.id,
          password: hashedPassword,
        })

        const generated = yield* verificationTokenService.generate(5)

        const verification = yield* Verification.create({
          userId: newUser.id,
          type: 'verify_email',
          token: generated.hash,
          expiresAt: generated.expiresAt,
        })

        yield* Effect.gen(function* () {
          yield* userRepository.save(newUser)
          yield* accountRepository.save(newAccount)
          yield* verificationRepository.save(verification)
        }).pipe(withTransaction)

        const verifyUrl = new URL('/auth/verify', getBaseUrl())
        verifyUrl.searchParams.set(
          'token',
          `${verification.id}.${generated.secret}`
        )

        const emailTemplate = yield* renderEmail({
          template: 'welcome',
          data: { username, verifyUrl: verifyUrl.toString() },
        })

        yield* emailService.send({ to: [email], ...emailTemplate })

        return { userId: newUser.id } satisfies RegisterDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
