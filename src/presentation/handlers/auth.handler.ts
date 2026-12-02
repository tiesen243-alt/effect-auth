import * as Effect from 'effect/Effect'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { LoginDto } from '@/application/dtos/login.dto'
import { RegisterDto } from '@/application/dtos/register.dto'
import { VerifyEmailDto } from '@/application/dtos/verify-email.dto'
import { WhoamiDto } from '@/application/dtos/whoami.dto'
import { LoginUseCase } from '@/application/use-cases/login.use-case'
import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { RegisterUseCase } from '@/application/use-cases/register.use-case'
import { VerifyEmailUseCase } from '@/application/use-cases/verify-email.use-case'
import { WhoamiUseCase } from '@/application/use-cases/whoami.use-case'
import { Api } from '@/presentation/api'

export const AuthHandler = HttpApiBuilder.group(Api, 'auth', (handlers) =>
  handlers
    .handle('login', ({ payload }) =>
      Effect.map(
        LoginUseCase.use((s) => s.execute(payload)),
        (data) => new LoginDto({ data })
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

    .handle('whoami', () =>
      Effect.map(
        WhoamiUseCase.use((s) => s.execute()),
        (data) => new WhoamiDto({ data })
      )
    )

    .handleAll(() => NotImplUseCase.use((s) => s.execute()))
)
