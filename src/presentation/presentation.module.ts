import * as Layer from 'effect/Layer'

import { AuthController } from '@/presentation/http/controllers/auth.controller'
import { OAuthController } from '@/presentation/http/controllers/oauth.controller'
import { PasswordController } from '@/presentation/http/controllers/password.controller'
import { SessionController } from '@/presentation/http/controllers/session.controller'
import { TwoFactorController } from '@/presentation/http/controllers/two-factor.controller'
import { AuthMiddleware } from '@/presentation/http/middleware/auth.middleware'

export class PresentationModule {
  public static create() {
    return Layer.provide(this.controllers, this.middleware)
  }

  private static get controllers() {
    return Layer.mergeAll(
      AuthController,
      OAuthController,
      PasswordController,
      SessionController,
      TwoFactorController
    )
  }

  private static get middleware() {
    return Layer.mergeAll(AuthMiddleware.layer)
  }
}
