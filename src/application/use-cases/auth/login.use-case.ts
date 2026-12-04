import type { Digest } from 'effect/crypto/Digest'
import type { SecureRandom } from 'effect/crypto/SecureRandom'
import type { Signature } from 'effect/crypto/Signature'

import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'

import type { LoginDto } from '@/application/dtos/auth/login.dto'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { AuthService } from '@/application/ports/services/auth.service'
import { PasswordService } from '@/application/ports/services/password.service'
import { Unauthorized } from '@/domain/errors/auth.error'

export class LoginUseCase extends Context.Service<
  LoginUseCase,
  {
    readonly execute: (
      input: LoginDto.Input
    ) => Effect.Effect<
      LoginDto.Output,
      Unauthorized,
      Digest | SecureRandom | Signature
    >
  }
>()('application/use-cases/auth/LoginUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository

    const authService = yield* AuthService
    const passwordService = yield* PasswordService

    return {
      execute: Effect.fn(function* (input) {
        const result = yield* accountRepository.findWithUser({
          provider: 'credentials',
          email: input.email,
        })

        if (
          !result ||
          result.password === null ||
          result.user.verifiedAt === null ||
          result.user.status !== 'active'
        )
          return yield* Effect.fail(
            new Unauthorized({ message: 'Invalid credentials' })
          )

        const isValid = yield* passwordService.verify(
          Redacted.value(input.password),
          result.password
        )
        if (!isValid)
          return yield* Effect.fail(
            new Unauthorized({ message: 'Invalid credentials' })
          )

        const { refreshToken, expiresAt } =
          yield* authService.createRefreshToken(result.user.id)
        const accessToken = yield* authService.createAccessToken({
          userId: result.user.id,
          userRole: result.user.role,
        })

        return {
          accessToken,
          refreshToken,
          expiresAt,
        } satisfies LoginDto.Output
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
