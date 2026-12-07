import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { OAuthDto } from '@/application/dtos/oauth/oauth.dto'
import { Unauthorized } from '@/domain/errors/auth.error'
import {
  InvalidParameter,
  ProviderNotSupported,
} from '@/domain/errors/oauth.error'

export class OAuthApi extends HttpApiGroup.make('oauth')
  .add(
    HttpApiEndpoint.get('redirect', '/:provider', {
      params: OAuthDto.Params,
      query: OAuthDto.Query,
      error: [ProviderNotSupported],
    })
  )

  .add(
    HttpApiEndpoint.get('callback', '/:provider/callback', {
      params: OAuthDto.Params,
      query: OAuthDto.Query,
      success: OAuthDto,
      error: [ProviderNotSupported, InvalidParameter, Unauthorized],
    })
  )

  .add(HttpApiEndpoint.get('list', '/'))

  .add(HttpApiEndpoint.delete('unlink', '/:provider'))

  .prefix('/oauth') {}
