import * as Effect from 'effect/Effect'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { GetSessionDto } from '@/application/dtos/session/get-session.dto'
import { ListSessionDto } from '@/application/dtos/session/list-session.dto'
import { RevokeAllSessionDto } from '@/application/dtos/session/revoke-all-session.dto'
import { RevokeSessionDto } from '@/application/dtos/session/revoke-session.dto'
import { GetSessionUseCase } from '@/application/use-cases/session/get-session.use-case'
import { ListSessionUseCase } from '@/application/use-cases/session/list-session.use-case'
import { RevokeAllSessionUseCase } from '@/application/use-cases/session/revoke-all-session.use-case'
import { RevokeSessionUseCase } from '@/application/use-cases/session/revoke-session.use-case'
import { Api } from '@/presentation/api'

export const SessionController = HttpApiBuilder.group(
  Api,
  'session',
  (handlers) =>
    handlers
      .handle('list', ({ query }) =>
        Effect.map(
          ListSessionUseCase.use((s) => s.execute(query)),
          (data) => new ListSessionDto({ data })
        )
      )

      .handle('get', ({ params }) =>
        Effect.map(
          GetSessionUseCase.use((s) => s.execute(params)),
          (data) => new GetSessionDto({ data })
        )
      )

      .handle('revoke-all', () =>
        Effect.map(
          RevokeAllSessionUseCase.use((s) => s.execute()),
          (data) => new RevokeAllSessionDto({ data })
        )
      )

      .handle('revoke', ({ params }) =>
        Effect.map(
          RevokeSessionUseCase.use((s) => s.execute(params)),
          (data) => new RevokeSessionDto({ data })
        )
      )
)
