import * as Schema from 'effect/Schema'

import { ApiResponse, Email } from '@/shared/schema'

export class ResendVerifyEmailDto extends ApiResponse<ResendVerifyEmailDto>()(
  'application/dtos/auth/ResendVerifyEmailDto',
  {
    status: 204,
    message: 'Email verified successfully',
  }
) {}

export namespace ResendVerifyEmailDto {
  export const Input = Schema.Struct({ email: Email })
  export type Input = typeof Input.Type

  export const Output = ResendVerifyEmailDto.fields.data
  export type Output = typeof Output.Type
}
