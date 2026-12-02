import * as Context from 'effect/Context'
import * as Digest from 'effect/crypto/Digest'
import * as Password from 'effect/crypto/Password'
import * as SecureRandom from 'effect/crypto/SecureRandom'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Layer from 'effect/Layer'

import type { RegisterDto } from '@/application/dtos/register.dto'

import { AccountRepository } from '@/application/ports/account.repository'
import { UserRepository } from '@/application/ports/user.repository'
import { VerificationRepository } from '@/application/ports/verification.repository'
import { Account } from '@/domain/account.entity'
import { UserAlreadyExits } from '@/domain/auth.error'
import { User } from '@/domain/user.entity'
import { Verification } from '@/domain/verification.entity'
import { getGravatarUrl, withTransaction } from '@/shared/utils'

export class RegisterUseCase extends Context.Service<
  RegisterUseCase,
  {
    readonly execute: (
      input: RegisterDto.Input
    ) => Effect.Effect<RegisterDto.Output, UserAlreadyExits, Digest.Digest>
  }
>()('application/use-cases/RegisterUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository
    const userRepository = yield* UserRepository
    const verificationRepository = yield* VerificationRepository

    const password = yield* Password.Password
    const secureRandom = yield* SecureRandom.SecureRandom
    const digest = yield* Digest.Digest

    return {
      execute: Effect.fn(function* (input) {
        const { email, username } = input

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

        const hashedPassword = yield* password
          .hash(input.password)
          .pipe(Effect.orDie)

        const newAccount = yield* Account.create({
          provider: 'credentials',
          providerId: newUser.id,
          userId: newUser.id,
          password: hashedPassword,
        })

        const token = yield* secureRandom.randomBytes(32)
        const tokenHash = yield* digest.digest(Digest.sha256, token)

        const verification = yield* Verification.create({
          userId: newUser.id,
          type: 'verify_email',
          token: tokenHash,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        })

        yield* Effect.gen(function* () {
          yield* userRepository.save(newUser)
          yield* accountRepository.save(newAccount)
          yield* verificationRepository.save(verification)
        }).pipe(withTransaction)

        const tokenString = Base64Url.encode(token)
        yield* Effect.log(`token=${verification.id}.${tokenString}`)

        return { userId: newUser.id } satisfies RegisterDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
