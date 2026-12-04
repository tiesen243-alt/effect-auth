import * as Schema from 'effect/Schema'

import { UserId } from '@/domain/entities/user.entity'
import { ApiResponse, Email, Password } from '@/shared/schema'

export class RegisterDto extends ApiResponse<RegisterDto>()(
  'application/dtos/auth/RegisterDto',
  {
    message: 'Registration successful',
    data: Schema.Struct({ userId: UserId }),
  }
) {}

export namespace RegisterDto {
  export const Input = Schema.Struct({
    username: Schema.String,
    email: Email,
    password: Schema.Redacted(Password),
    challenge: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = RegisterDto.fields.data
  export type Output = typeof Output.Type
}
