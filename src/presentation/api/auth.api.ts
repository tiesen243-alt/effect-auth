import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { LoginDto } from '@/application/dtos/auth/login.dto'
import { LogoutDto } from '@/application/dtos/auth/logout.dto'
import { RefreshDto } from '@/application/dtos/auth/refresh.dto'
import { RegisterDto } from '@/application/dtos/auth/register.dto'
import { ResendVerifyEmailDto } from '@/application/dtos/auth/resend-verify-email.dto'
import { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'
import { WhoamiDto } from '@/application/dtos/auth/whoami.dto'
import {
  InvalidVerificationToken,
  Unauthorized,
  UserAlreadyExits,
} from '@/domain/errors/auth.error'
import { InvalidChallengeToken } from '@/domain/errors/challenge.error'
import { EmailSendError } from '@/domain/errors/email.error'
import { AuthMiddleware } from '@/presentation/http/middleware/auth.middleware'

export class AuthApi extends HttpApiGroup.make('auth')
  .add(
    HttpApiEndpoint.post('login', '/login', {
      payload: LoginDto.Input,
      success: LoginDto,
      error: [Unauthorized, InvalidChallengeToken],
    })
  )

  .add(
    HttpApiEndpoint.post('logout', '/logout', {
      success: LogoutDto,
      error: [Unauthorized],
    })
  )

  .add(
    HttpApiEndpoint.post('refresh', '/refresh', {
      success: RefreshDto,
      error: [Unauthorized],
    })
  )

  .add(
    HttpApiEndpoint.post('register', '/register', {
      payload: RegisterDto.Input,
      success: RegisterDto,
      error: [UserAlreadyExits, EmailSendError, InvalidChallengeToken],
    })
  )

  .add(
    HttpApiEndpoint.post('verify-email', '/verify-email', {
      payload: VerifyEmailDto.Input,
      success: VerifyEmailDto,
      error: [InvalidVerificationToken, InvalidChallengeToken],
    })
  )

  .add(
    HttpApiEndpoint.post('resend-verify-email', '/verify-email/resend', {
      payload: ResendVerifyEmailDto.Input,
      success: ResendVerifyEmailDto,
      error: [EmailSendError, InvalidChallengeToken],
    })
  )

  .add(
    HttpApiEndpoint.get('whoami', '/whoami', {
      success: WhoamiDto,
      error: [Unauthorized],
    }).middleware(AuthMiddleware)
  ) {}
