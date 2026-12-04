import * as Effect from 'effect/Effect'
import { HttpServerResponse } from 'effect/http'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { LoginDto } from '@/application/dtos/auth/login.dto'
import { LogoutDto } from '@/application/dtos/auth/logout.dto'
import { RefreshDto } from '@/application/dtos/auth/refresh.dto'
import { RegisterDto } from '@/application/dtos/auth/register.dto'
import { ResendVerifyEmailDto } from '@/application/dtos/auth/resend-verify-email.dto'
import { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'
import { WhoamiDto } from '@/application/dtos/auth/whoami.dto'
import { LoginUseCase } from '@/application/use-cases/auth/login.use-case'
import { LogoutUseCase } from '@/application/use-cases/auth/logout.use-case'
import { RefreshUseCase } from '@/application/use-cases/auth/refresh.use-case'
import { RegisterUseCase } from '@/application/use-cases/auth/register.use-case'
import { ResendVerifyEmailUseCase } from '@/application/use-cases/auth/resend-verify-email.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/auth/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/auth/whoami.use-case'
import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { Api } from '@/presentation/api'
import {
  ACCESS_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
} from '@/shared/constants'

export const AuthController = HttpApiBuilder.group(Api, 'auth', (handlers) =>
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

    .handle('logout', () =>
      LogoutUseCase.use((s) => s.execute()).pipe(
        Effect.flatMap((data) =>
          Effect.flatMap(
            HttpServerResponse.json(new LogoutDto({ data })),
            HttpServerResponse.setCookies([
              [REFRESH_TOKEN_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
              [ACCESS_TOKEN_COOKIE, '', { ...COOKIE_OPTIONS, maxAge: 0 }],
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

    .handle('resend-verify-email', ({ payload }) =>
      Effect.map(
        ResendVerifyEmailUseCase.use((s) => s.execute(payload)),
        (data) => new ResendVerifyEmailDto({ data })
      )
    )

    .handleAll(() => NotImplUseCase.use((s) => s.execute()))
)
