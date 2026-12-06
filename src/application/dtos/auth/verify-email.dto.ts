import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class VerifyEmailDto extends ApiResponse<VerifyEmailDto>()(
  'application/dtos/auth/VerifyEmailDto',
  {
    message: 'Email verified successfully',
  }
) {}

export namespace VerifyEmailDto {
  export const Input = Schema.Struct({
    token: Schema.Redacted(Schema.String),
    challenge: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = VerifyEmailDto.fields.data
  export type Output = typeof Output.Type
}
