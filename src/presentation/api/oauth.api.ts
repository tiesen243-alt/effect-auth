import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

export class OAuthApi extends HttpApiGroup.make('oauth')
  .add(HttpApiEndpoint.get('redirect', '/:provider'))

  .add(HttpApiEndpoint.get('callback', '/:provider/callback'))

  .add(HttpApiEndpoint.get('list', '/'))

  .add(HttpApiEndpoint.delete('unlink', '/:provider'))

  .prefix('/oauth') {}
