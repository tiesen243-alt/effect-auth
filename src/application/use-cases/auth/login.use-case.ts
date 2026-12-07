import type { HttpServerRequest } from 'effect/http/HttpServerRequest'

import { cache } from 'cloudflare:workers'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { LoginDto } from '@/application/dtos/auth/login.dto'
import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { AuthService } from '@/application/ports/services/auth.service'
import { ChallengeService } from '@/application/ports/services/challenge.service'
import { PasswordService } from '@/application/ports/services/password.service'
import { Unauthorized } from '@/domain/errors/auth.error'

export class LoginUseCase extends Context.Service<
  LoginUseCase,
  {
    readonly execute: (
      input: LoginDto.Input
    ) => Effect.Effect<
      LoginDto.Output,
      InvalidChallengeToken | Unauthorized,
      HttpServerRequest
    >
  }
>()('application/use-cases/auth/LoginUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository

    const challengeService = yield* ChallengeService
    const passwordService = yield* PasswordService
    const authService = yield* AuthService

    return {
      execute: Effect.fn(function* (input) {
        const { email, password, challenge } = input

        yield* challengeService.verify(challenge, 'login')

        const result = yield* accountRepository.findWithUser({
          provider: 'credentials',
          email,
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

        const isValid = yield* passwordService.verify(password, result.password)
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

        yield* Effect.tryPromise(() =>
          cache.purge({ pathPrefixes: ['/api/auth/whoami'] })
        ).pipe(Effect.orElseSucceed(() => null))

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
