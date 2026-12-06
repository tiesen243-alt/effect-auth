import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { GetSessionDto } from '@/application/dtos/session/get-session.dto'
import { ListSessionDto } from '@/application/dtos/session/list-session.dto'
import { RevokeAllSessionDto } from '@/application/dtos/session/revoke-all-session.dto'
import { RevokeSessionDto } from '@/application/dtos/session/revoke-session.dto'
import { SessionNotFound } from '@/domain/errors/session.error'
import { AuthMiddleware } from '@/presentation/http/middleware/auth.middleware'

export class SessionApi extends HttpApiGroup.make('session')
  .add(
    HttpApiEndpoint.get('list', '/', {
      query: ListSessionDto.Input,
      success: ListSessionDto,
    })
  )

  .add(
    HttpApiEndpoint.get('get', '/:id', {
      params: GetSessionDto.Input,
      success: GetSessionDto,
      error: [SessionNotFound],
    })
  )

  .add(
    HttpApiEndpoint.delete('revoke-all', '/', {
      success: RevokeAllSessionDto,
    })
  )

  .add(
    HttpApiEndpoint.delete('revoke', '/:id', {
      params: RevokeSessionDto.Input,
      success: RevokeSessionDto,
      error: [SessionNotFound],
    })
  )

  .middleware(AuthMiddleware)
  .prefix('/sessions') {}
