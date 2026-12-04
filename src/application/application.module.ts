import * as Layer from 'effect/Layer'

import { LoginUseCase } from '@/application/use-cases/auth/login.use-case'
import { LogoutUseCase } from '@/application/use-cases/auth/logout.use-case'
import { RefreshUseCase } from '@/application/use-cases/auth/refresh.use-case'
import { RegisterUseCase } from '@/application/use-cases/auth/register.use-case'
import { ResendVerifyEmailUseCase } from '@/application/use-cases/auth/resend-verify-email.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/auth/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/auth/whoami.use-case'

export class ApplicationModule {
  public static create() {
    return Layer.mergeAll(this.authUseCases)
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
}
