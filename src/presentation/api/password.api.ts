import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { ChangePasswordDto } from '@/application/dtos/password/change-password.dto'
import { ForgotPasswordDto } from '@/application/dtos/password/forgot-password.dto'
import { ResetPasswordDto } from '@/application/dtos/password/reset-password.dto'
import {
  InvalidVerificationToken,
  Unauthorized,
} from '@/domain/errors/auth.error'
import { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import { EmailSendError } from '@/domain/errors/email.error'
import { AuthMiddleware } from '@/presentation/http/middleware/auth.middleware'

export class PasswordApi extends HttpApiGroup.make('password')
  .add(
    HttpApiEndpoint.post('change', '/change', {
      payload: ChangePasswordDto.Input,
      success: ChangePasswordDto,
      error: [Unauthorized],
    }).middleware(AuthMiddleware)
  )

  .add(
    HttpApiEndpoint.post('forgot', '/forgot', {
      payload: ForgotPasswordDto.Input,
      success: ForgotPasswordDto,
      error: [InvalidChallengeToken, EmailSendError],
    })
  )

  .add(
    HttpApiEndpoint.post('reset', '/reset', {
      payload: ResetPasswordDto.Input,
      success: ResetPasswordDto,
      error: [InvalidChallengeToken, InvalidVerificationToken],
    })
  )

  .prefix('/password') {}
