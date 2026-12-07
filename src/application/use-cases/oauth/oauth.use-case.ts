import type { HttpServerRequest } from 'effect/http/HttpServerRequest'

import { cache } from 'cloudflare:workers'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { OAuthDto } from '@/application/dtos/oauth/oauth.dto'
import type { UserId } from '@/domain/entities/user.entity'
import type { OAuthAccount } from '@/domain/types'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { UserRepository } from '@/application/ports/repositories/user.repository'
import { AuthService } from '@/application/ports/services/auth.service'
import { Account } from '@/domain/entities/account.entity'
import { User } from '@/domain/entities/user.entity'
import { Unauthorized } from '@/domain/errors/auth.error'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'
import { withTransaction } from '@/shared/transaction'

export class OAuthUseCase extends Context.Service<
  OAuthUseCase,
  {
    readonly execute: (input: {
      provider: OAuthDto.Params['provider']
      oauthAccount: OAuthAccount
      link: OAuthDto.Query['link']
    }) => Effect.Effect<OAuthDto.Output, Unauthorized, HttpServerRequest>
  }
>()('application/use-cases/auth/OAuthUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository
    const userRepository = yield* UserRepository
    const authService = yield* AuthService

    const findAccount = (provider: string, providerId: string) =>
      accountRepository
        .findMany({ where: { provider, providerId }, limit: 1 })
        .pipe(Effect.map(([account]) => account))

    const findUser = (email: string) =>
      userRepository
        .findMany({ where: { email }, limit: 1 })
        .pipe(Effect.map(([user]) => user))

    const createAccount = (
      provider: OAuthDto.Params['provider'],
      providerId: Account['providerId'],
      userId: UserId
    ) => Account.create({ provider, providerId, userId, password: null })

    const linkAccount = Effect.fn(function* (
      provider: OAuthDto.Params['provider'],
      oauthAccount: OAuthAccount
    ) {
      const currentUser = yield* Effect.serviceOption(CurrentUser)

      if (currentUser._tag === 'None')
        return yield* Effect.fail(new Unauthorized())

      const { userId, userRole } = currentUser.value
      const existing = yield* findAccount(provider, oauthAccount.id)

      if (existing && existing.userId !== userId)
        return yield* Effect.fail(new Unauthorized())

      if (!existing) {
        const account = yield* createAccount(provider, oauthAccount.id, userId)
        yield* accountRepository.save(account).pipe(withTransaction)
      }

      return { userId, userRole }
    })

    const authenticate = Effect.fn(function* (
      provider: OAuthDto.Params['provider'],
      oauthAccount: OAuthAccount
    ) {
      const { id: providerId, name: username, email, image } = oauthAccount

      const existingAccount = yield* findAccount(provider, providerId)
      if (existingAccount) {
        const user = yield* userRepository
          .findMany({ where: { id: { eq: existingAccount.userId } }, limit: 1 })
          .pipe(Effect.map(([_user]) => _user))

        if (user?.status !== 'active')
          return yield* Effect.fail(new Unauthorized())

        return { userId: user.id, userRole: user.role }
      }

      let user = yield* findUser(email)
      const isNewUser = !user

      if (user && user.status !== 'active')
        return yield* Effect.fail(new Unauthorized())

      user ??= yield* User.create({
        email,
        image,
        username,
        verifiedAt: new Date(),
      })

      const account = yield* createAccount(provider, providerId, user.id)

      yield* Effect.gen(function* () {
        if (isNewUser) yield* userRepository.save(user)
        yield* accountRepository.save(account)
      }).pipe(withTransaction)

      return { userId: user.id, userRole: user.role }
    })

    return {
      execute: Effect.fn(function* (input) {
        const { provider, oauthAccount, link } = input

        const { userId, userRole } =
          link === 'true'
            ? yield* linkAccount(provider, oauthAccount)
            : yield* authenticate(provider, oauthAccount)

        let accessToken = '',
          expiresAt = new Date(),
          refreshToken = ''

        if (link === 'false') {
          ;({ refreshToken, expiresAt } =
            yield* authService.createRefreshToken(userId))

          accessToken = yield* authService.createAccessToken({
            userId,
            userRole,
          })

          yield* Effect.tryPromise(() =>
            cache.purge({ pathPrefixes: ['/api/auth/whoami'] })
          ).pipe(Effect.orElseSucceed(() => null))
        }

        return { refreshToken, accessToken, expiresAt }
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
