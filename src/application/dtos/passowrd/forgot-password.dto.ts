import * as Schema from 'effect/Schema'

import { ApiResponse, Email } from '@/shared/schema'

export class ForgotPasswordDto extends ApiResponse<ForgotPasswordDto>()(
  'application/dtos/auth/ForgotPasswordDto',
  { message: 'Reset password url sent' }
) {}

export namespace ForgotPasswordDto {
  export const Input = Schema.Struct({ email: Email })
  export type Input = typeof Input.Type

  export const Output = ForgotPasswordDto.fields.data
  export type Output = typeof Output.Type
}
