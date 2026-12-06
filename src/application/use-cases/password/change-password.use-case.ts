import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'

import type { ChangePasswordDto } from '@/application/dtos/password/change-password.dto'

import { AccountRepository } from '@/application/ports/repositories/account.repository'
import { PasswordService } from '@/application/ports/services/password.service'
import { Account } from '@/domain/entities/account.entity'
import { Unauthorized } from '@/domain/errors/auth.error'
import { CurrentUser } from '@/presentation/http/middleware/auth.middleware'

export class ChangePasswordUseCase extends Context.Service<
  ChangePasswordUseCase,
  {
    readonly execute: (
      input: ChangePasswordDto.Input
    ) => Effect.Effect<ChangePasswordDto.Output, Unauthorized, CurrentUser>
  }
>()('application/use-cases/auth/ChangePasswordUseCase', {
  make: Effect.gen(function* () {
    const accountRepository = yield* AccountRepository
    const passwordService = yield* PasswordService

    return {
      execute: Effect.fn(function* (input) {
        const { currentPassword, newPassword } = input
        const { userId } = yield* CurrentUser

        let [account] = yield* accountRepository.findMany({
          where: { provider: 'credentials', providerId: userId },
          limit: 1,
        })

        if (account?.password) {
          if (!currentPassword) return yield* Effect.fail(new Unauthorized())

          const isValid = yield* passwordService.verify(
            currentPassword,
            account.password
          )

          if (!isValid) return yield* Effect.fail(new Unauthorized())
        }

        const hashedPassword = yield* passwordService.hash(newPassword)

        account ??= yield* Account.create({
          provider: 'credentials',
          providerId: userId,
          password: hashedPassword,
          userId,
        })

        yield* accountRepository.save(
          account.update({ password: hashedPassword })
        )

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
