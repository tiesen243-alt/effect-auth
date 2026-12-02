import type { Digest } from 'effect/crypto/Digest'
import type { SecureRandom } from 'effect/crypto/SecureRandom'
import type { Signature } from 'effect/crypto/Signature'

import * as Context from 'effect/Context'
import * as Password from 'effect/crypto/Password'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { LoginDto } from '@/application/dtos/login.dto'

import { AccountRepository } from '@/application/ports/account.repository'
import { AuthService } from '@/application/ports/auth.service'
import { Unauthorized } from '@/domain/auth.error'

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
>()('application/use-cases/LoginUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository

    const authService = yield* AuthService

    const password = yield* Password.Password

    return {
      execute: Effect.fn(function* (input) {
        const result = yield* accountRepository.findWithUser({
          provider: 'credentials',
          email: input.email,
        })
        if (!result || result.password === null)
          return yield* Effect.fail(new Unauthorized())

        const isValid = yield* password
          .verify(input.password, result.password)
          .pipe(Effect.mapError(() => new Unauthorized()))
        if (!isValid) return yield* Effect.fail(new Unauthorized())

        const { refreshToken, expiresAt } =
          yield* authService.createRefreshToken(result.user.id)
        const accessToken = yield* authService.createAccessToken({
          userId: result.user.id,
          userRole: result.user.role,
        })

        return { accessToken, refreshToken, expiresAt }
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
