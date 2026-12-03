import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class RefreshDto extends ApiResponse<RefreshDto>()(
  'application/dtos/auth/RefreshDto',
  {
    message: 'Refresh token successful',
    data: Schema.Struct({
      accessToken: Schema.String,
      refreshToken: Schema.String,
      expiresAt: Schema.Date,
    }),
  }
) {}

export namespace RefreshDto {
  export const Input = Schema.Void
  export type Input = typeof Input.Type

  export const Output = RefreshDto.fields.data
  export type Output = typeof Output.Type
}
