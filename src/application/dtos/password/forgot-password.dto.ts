import * as Schema from 'effect/Schema'

import { ApiResponse, Email } from '@/shared/schema'

export class ForgotPasswordDto extends ApiResponse<ForgotPasswordDto>()(
  'application/dtos/auth/ForgotPasswordDto',
  {
    message:
      'If an account with that email exists, a password reset link has been sent.',
  }
) {}

export namespace ForgotPasswordDto {
  export const Input = Schema.Struct({
    email: Email,
    challenge: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = ForgotPasswordDto.fields.data
  export type Output = typeof Output.Type
}
