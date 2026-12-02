import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

export class PasswordApi extends HttpApiGroup.make('password')
  .add(HttpApiEndpoint.post('change', '/change'))

  .add(HttpApiEndpoint.post('forgot', '/forgot'))
  .add(HttpApiEndpoint.post('reset', '/reset'))

  .prefix('/password') {}
