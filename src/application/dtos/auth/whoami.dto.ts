import * as Schema from 'effect/Schema'

import { SessionWithUser } from '@/domain/types'
import { ApiResponse } from '@/shared/schema'

export class WhoamiDto extends ApiResponse<WhoamiDto>()(
  'application/dtos/auth/WhoamiDto',
  {
    message: 'User retrieved successfully',
    data: SessionWithUser.fields.user,
  }
) {}

export namespace WhoamiDto {
  export const Input = Schema.Void
  export type Input = typeof Input.Type

  export const Output = WhoamiDto.fields.data
  export type Output = typeof Output.Type
}
