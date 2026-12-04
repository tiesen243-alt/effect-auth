import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

export class TwoFactorApi extends HttpApiGroup.make('two-factor')
  .add(HttpApiEndpoint.post('generate', '/generate'))

  .add(HttpApiEndpoint.post('confirm', '/confirm'))

  .add(HttpApiEndpoint.post('verify', '/verify'))

  .add(HttpApiEndpoint.post('recovery-codes', '/recovery-codes/regenerate'))

  .add(HttpApiEndpoint.delete('delete', '/'))

  .prefix('/2fa') {}
