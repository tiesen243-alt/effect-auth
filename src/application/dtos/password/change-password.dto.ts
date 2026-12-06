import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class ChangePasswordDto extends ApiResponse<ChangePasswordDto>()(
  'application/dtos/auth/ChangePasswordDto',
  {
    message: 'Your password has been change successfully.',
  }
) {}

export namespace ChangePasswordDto {
  export const Input = Schema.Struct({
    currentPassword: Schema.optional(Schema.Redacted(Schema.String)),
    newPassword: Schema.Redacted(Schema.String),
  })
  export type Input = typeof Input.Type

  export const Output = ChangePasswordDto.fields.data
  export type Output = typeof Output.Type
}
