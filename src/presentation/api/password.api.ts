import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'

import { ForgotPasswordDto } from '@/application/dtos/passowrd/forgot-password.dto'
import { InvalidChallengeToken } from '@/domain/errors/challenge.error'

export class PasswordApi extends HttpApiGroup.make('password')
  .add(HttpApiEndpoint.post('change', '/change'))

  .add(
    HttpApiEndpoint.post('forgot', '/forgot', {
      payload: ForgotPasswordDto.Input,
      success: ForgotPasswordDto,
      error: [InvalidChallengeToken],
    })
  )

  .add(HttpApiEndpoint.post('reset', '/reset'))

  .prefix('/password') {}
