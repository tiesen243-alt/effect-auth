import * as Layer from 'effect/Layer'

import { LoginUseCase } from '@/application/use-cases/auth/login.use-case'
import { LogoutUseCase } from '@/application/use-cases/auth/logout.use-case'
import { RefreshUseCase } from '@/application/use-cases/auth/refresh.use-case'
import { RegisterUseCase } from '@/application/use-cases/auth/register.use-case'
import { ResendVerifyEmailUseCase } from '@/application/use-cases/auth/resend-verify-email.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/auth/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/auth/whoami.use-case'
import { OAuthUseCase } from '@/application/use-cases/oauth/oauth.use-case'
import { ChangePasswordUseCase } from '@/application/use-cases/password/change-password.use-case'
import { ForgotPasswordUseCase } from '@/application/use-cases/password/forgot-password.use-case'
import { ResetPasswordUseCase } from '@/application/use-cases/password/reset-password.use-case'
import { GetSessionUseCase } from '@/application/use-cases/session/get-session.use-case'
import { ListSessionUseCase } from '@/application/use-cases/session/list-session.use-case'
import { RevokeAllSessionUseCase } from '@/application/use-cases/session/revoke-all-session.use-case'
import { RevokeSessionUseCase } from '@/application/use-cases/session/revoke-session.use-case'

export class ApplicationModule {
  public static create() {
    return Layer.mergeAll(
      this.authUseCases,
      this.oauthUseCases,
      this.passwordUseCases,
      this.sessionUseCase
    )
  }

  private static get authUseCases() {
    return Layer.mergeAll(
      LoginUseCase.layer,
      LogoutUseCase.layer,
      RefreshUseCase.layer,
      RegisterUseCase.layer,
      ResendVerifyEmailUseCase.layer,
      VerifyEmailUseCase.layer,
      WhoamiUseCase.layer
    )
  }

  private static get oauthUseCases() {
    return Layer.mergeAll(OAuthUseCase.layer)
  }

  private static get passwordUseCases() {
    return Layer.mergeAll(
      ChangePasswordUseCase.layer,
      ForgotPasswordUseCase.layer,
      ResetPasswordUseCase.layer
    )
  }

  private static get sessionUseCase() {
    return Layer.mergeAll(
      GetSessionUseCase.layer,
      ListSessionUseCase.layer,
      RevokeAllSessionUseCase.layer,
      RevokeSessionUseCase.layer
    )
  }
}
