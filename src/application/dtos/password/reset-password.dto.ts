import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class ResetPasswordDto extends ApiResponse<ResetPasswordDto>()(
  'application/dtos/auth/ResetPasswordDto',
  {
    message: 'Your password has been reset successfully.',
  }
) {}

export namespace ResetPasswordDto {
  export const Input = Schema.Struct({
    token: Schema.Redacted(Schema.String),
    password: Schema.Redacted(Schema.String),
    challenge: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = ResetPasswordDto.fields.data
  export type Output = typeof Output.Type
}
