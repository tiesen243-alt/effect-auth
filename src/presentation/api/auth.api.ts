import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { LoginDto } from '@/application/dtos/login.dto'
import { RefreshDto } from '@/application/dtos/refresh.dto'
import { RegisterDto } from '@/application/dtos/register.dto'
import { VerifyEmailDto } from '@/application/dtos/verify-email.dto'
import { WhoamiDto } from '@/application/dtos/whoami.dto'
import {
  InvalidVerificationToken,
  Unauthorized,
  UserAlreadyExits,
} from '@/domain/auth.error'
import { AuthMiddleware } from '@/presentation/middlewares/auth.middleware'

export class AuthApi extends HttpApiGroup.make('auth')
  .add(
    HttpApiEndpoint.post('login', '/login', {
      payload: LoginDto.Input,
      success: LoginDto,
      error: [Unauthorized],
    })
  )

  .add(HttpApiEndpoint.post('logout', '/logout'))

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
      error: [UserAlreadyExits],
    })
  )

  .add(
    HttpApiEndpoint.post('verify-email', '/verify-email', {
      payload: VerifyEmailDto.Input,
      success: VerifyEmailDto,
      error: [InvalidVerificationToken],
    })
  )

  .add(HttpApiEndpoint.post('resend-verify-email', '/verify-email/resend'))

  .add(
    HttpApiEndpoint.get('whoami', '/whoami', {
      success: WhoamiDto,
      error: [Unauthorized],
    }).middleware(AuthMiddleware)
  ) {}
