import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class RevokeAllSessionDto extends ApiResponse<RevokeAllSessionDto>()(
  'application/dtos/auth/RevokeSessionDto',
  {
    message: 'All sessions revoked successfully',
  }
) {}

export namespace RevokeAllSessionDto {
  export const Input = Schema.Void
  export type Input = typeof Input.Type

  export const Output = RevokeAllSessionDto.fields.data
  export type Output = typeof Output.Type
}
