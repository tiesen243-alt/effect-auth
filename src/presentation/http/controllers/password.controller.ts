import * as Effect from 'effect/Effect'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { ChangePasswordDto } from '@/application/dtos/password/change-password.dto'
import { ForgotPasswordDto } from '@/application/dtos/password/forgot-password.dto'
import { ResetPasswordDto } from '@/application/dtos/password/reset-password.dto'
import { ChangePasswordUseCase } from '@/application/use-cases/password/change-password.use-case'
import { ForgotPasswordUseCase } from '@/application/use-cases/password/forgot-password.use-case'
import { ResetPasswordUseCase } from '@/application/use-cases/password/reset-password.use-case'
import { Api } from '@/presentation/api'

export const PasswordController = HttpApiBuilder.group(
  Api,
  'password',
  (handlers) =>
    handlers
      .handle('forgot', ({ payload }) =>
        Effect.map(
          ForgotPasswordUseCase.use((s) => s.execute(payload)),
          (data) => new ForgotPasswordDto({ data })
        )
      )

      .handle('reset', ({ payload }) =>
        Effect.map(
          ResetPasswordUseCase.use((s) => s.execute(payload)),
          (data) => new ResetPasswordDto({ data })
        )
      )

      .handle('change', ({ payload }) =>
        Effect.map(
          ChangePasswordUseCase.use((s) => s.execute(payload)),
          (data) => new ChangePasswordDto({ data })
        )
      )
)
