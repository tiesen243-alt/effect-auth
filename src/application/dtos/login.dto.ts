import * as Schema from 'effect/Schema'

import { ApiResponse, Email, Password } from '@/shared/schema'

export class LoginDto extends ApiResponse<LoginDto>()(
  'application/dto/LoginDto',
  {
    message: 'Login successful',
    data: Schema.Struct({
      accessToken: Schema.Redacted(Schema.String),
      refreshToken: Schema.String,
      expiresAt: Schema.Date,
    }),
  }
) {}

export namespace LoginDto {
  export const Input = Schema.Struct({ email: Email, password: Password })
  export type Input = typeof Input.Type

  export const Output = LoginDto.fields.data
  export type Output = typeof Output.Type
}
