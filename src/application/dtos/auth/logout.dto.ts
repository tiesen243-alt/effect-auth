import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class LogoutDto extends ApiResponse<LogoutDto>()(
  'application/dtos/auth/LogoutDto',
  {
    status: 204,
    message: 'Logout  successful',
  }
) {}

export namespace LogoutDto {
  export const Input = Schema.Void
  export type Input = typeof Input.Type

  export const Output = LogoutDto.fields.data
  export type Output = typeof Output.Type
}
