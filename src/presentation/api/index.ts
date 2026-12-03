import * as HttpApi from 'effect/http-api/HttpApi'

import { AuthApi } from '@/presentation/api/auth.api'
import { OAuthApi } from '@/presentation/api/oauth.api'
import { PasswordApi } from '@/presentation/api/password.api'
import { SessionApi } from '@/presentation/api/session.api'
import { TwoFactorApi } from '@/presentation/api/two-factor.api'

export class Api extends HttpApi.make('presentation/api/Api')
  .add(AuthApi)
  .add(OAuthApi)
  .add(SessionApi)
  .add(PasswordApi)
  .add(TwoFactorApi)

  .prefix('/api/auth') {}
