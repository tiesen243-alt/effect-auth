import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

export class SessionApi extends HttpApiGroup.make('session')
  .add(HttpApiEndpoint.get('list', '/'))

  .add(HttpApiEndpoint.get('get', '/:id'))

  .add(HttpApiEndpoint.delete('revoke-all', '/'))

  .add(HttpApiEndpoint.delete('revoke', '/:id'))

  .prefix('/sessions') {}
