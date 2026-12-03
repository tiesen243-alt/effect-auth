import * as Context from 'effect/Context'
import * as Digest from 'effect/crypto/Digest'
import * as Effect from 'effect/Effect'
import * as Base64Url from 'effect/encoding/Base64Url'
import * as Layer from 'effect/Layer'

import type { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'

import { UserRepository } from '@/application/ports/repositories/user.repository'
import { VerificationRepository } from '@/application/ports/repositories/verification.repository'
import { InvalidVerificationToken } from '@/domain/errors/auth.error'
import { constantTimeEqual } from '@/shared/crypto'
import { withTransaction } from '@/shared/utils'

export class VerifyEmailUseCase extends Context.Service<
  VerifyEmailUseCase,
  {
    readonly execute: (
      input: VerifyEmailDto.Input
    ) => Effect.Effect<VerifyEmailDto.Output, InvalidVerificationToken>
  }
>()('application/use-cases/auth/VerifyEmailUseCase', {
  make: Effect.gen(function* () {
    const verificationRepository = yield* VerificationRepository
    const userRepository = yield* UserRepository

    const digest = yield* Digest.Digest

    return {
      execute: Effect.fn(function* (input) {
        const [id, secret] = input.token.split('.')
        if (!id || !secret)
          return yield* Effect.fail(new InvalidVerificationToken())

        const tokenResult = Base64Url.decode(secret)
        if (tokenResult._tag === 'Failure')
          return yield* Effect.fail(new InvalidVerificationToken())

        const row = yield* verificationRepository.findWithUser(id as never)
        if (!row) return yield* Effect.fail(new InvalidVerificationToken())
        const { verification, user } = row

        const tokenHash = yield* digest.digest(
          Digest.sha256,
          tokenResult.success
        )
        const isValid = constantTimeEqual(verification.token, tokenHash)
        if (!isValid) return yield* Effect.fail(new InvalidVerificationToken())

        const updatedUser = user.update({
          status: 'active',
          verifiedAt: new Date(),
        })

        yield* Effect.gen(function* () {
          yield* userRepository.save(updatedUser)
          yield* verificationRepository.delete(verification)
        }).pipe(withTransaction)

        return null
      }),
    }
  }),
}) {
  public static readonly layer = Layer.effect(this, this.make)
}
