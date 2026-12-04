import * as Schema from 'effect/Schema'

import { ApiResponse, Email, Password } from '@/shared/schema'

export class LoginDto extends ApiResponse<LoginDto>()(
  'application/dtos/auth/LoginDto',
  {
    message: 'Login successful',
    data: Schema.Struct({
      accessToken: Schema.String,
      refreshToken: Schema.String,
      expiresAt: Schema.Date,
    }),
  }
) {}

export namespace LoginDto {
  export const Input = Schema.Struct({
    email: Email,
    password: Schema.Redacted(Password),
    challenge: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = LoginDto.fields.data
  export type Output = typeof Output.Type
}
