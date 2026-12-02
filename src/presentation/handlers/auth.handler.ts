import * as Effect from 'effect/Effect'
import { HttpServerResponse } from 'effect/http'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { LoginDto } from '@/application/dtos/login.dto'
import { RefreshDto } from '@/application/dtos/refresh.dto'
import { RegisterDto } from '@/application/dtos/register.dto'
import { VerifyEmailDto } from '@/application/dtos/verify-email.dto'
import { WhoamiDto } from '@/application/dtos/whoami.dto'
import { LoginUseCase } from '@/application/use-cases/login.use-case'
import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { RefreshUseCase } from '@/application/use-cases/refresh.use-case'
import { RegisterUseCase } from '@/application/use-cases/register.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/whoami.use-case'
import { Api } from '@/presentation/api'
import {
  ACCESS_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
} from '@/shared/contants'

export const AuthHandler = HttpApiBuilder.group(Api, 'auth', (handlers) =>
  handlers
    .handle('login', ({ payload }) =>
      LoginUseCase.use((s) => s.execute(payload)).pipe(
        Effect.flatMap((data) =>
          Effect.flatMap(
            HttpServerResponse.json(new LoginDto({ data })),
            HttpServerResponse.setCookies([
              [
                REFRESH_TOKEN_COOKIE,
                data.refreshToken,
                { ...COOKIE_OPTIONS, expires: data.expiresAt },
              ],
              [
                ACCESS_TOKEN_COOKIE,
                data.accessToken,
                { ...COOKIE_OPTIONS, maxAge: '15 minutes' },
              ],
            ])
          ).pipe(Effect.orDie)
        )
      )
    )

    .handle('register', ({ payload }) =>
      Effect.map(
        RegisterUseCase.use((s) => s.execute(payload)),
        (data) => new RegisterDto({ data })
      )
    )

    .handle('verify-email', ({ payload }) =>
      Effect.map(
        VerifyEmailUseCase.use((s) => s.execute(payload)),
        (data) => new VerifyEmailDto({ data })
      )
    )

    .handle('refresh', () =>
      RefreshUseCase.use((s) => s.execute()).pipe(
        Effect.flatMap((data) =>
          Effect.flatMap(
            HttpServerResponse.json(new RefreshDto({ data })),
            HttpServerResponse.setCookies([
              [
                REFRESH_TOKEN_COOKIE,
                data.refreshToken,
                { ...COOKIE_OPTIONS, expires: data.expiresAt },
              ],
              [
                ACCESS_TOKEN_COOKIE,
                data.accessToken,
                { ...COOKIE_OPTIONS, maxAge: '15 minutes' },
              ],
            ])
          ).pipe(Effect.orDie)
        )
      )
    )

    .handle('whoami', () =>
      Effect.map(
        WhoamiUseCase.use((s) => s.execute()),
        (data) => new WhoamiDto({ data })
      )
    )

    .handleAll(() => NotImplUseCase.use((s) => s.execute()))
)
