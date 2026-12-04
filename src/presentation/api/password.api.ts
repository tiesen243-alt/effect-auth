import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { ForgotPasswordDto } from '@/application/dtos/passowrd/forgot-password.dto'

export class PasswordApi extends HttpApiGroup.make('password')
  .add(HttpApiEndpoint.post('change', '/change'))

  .add(
    HttpApiEndpoint.post('forgot', '/forgot', {
      payload: ForgotPasswordDto.Input,
      success: ForgotPasswordDto,
    })
  )

  .add(HttpApiEndpoint.post('reset', '/reset'))

  .prefix('/password') {}
