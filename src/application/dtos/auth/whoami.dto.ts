import * as Schema from 'effect/Schema'

import { User } from '@/domain/entities/user.entity'
import { ApiResponse } from '@/shared/schema'

export class WhoamiDto extends ApiResponse<WhoamiDto>()(
  'application/dtos/auth/WhoamiDto',
  {
    message: 'User retrieved successfully',
    data: User,
  }
) {}

export namespace WhoamiDto {
  export const Input = Schema.Void
  export type Input = typeof Input.Type

  export const Output = WhoamiDto.fields.data
  export type Output = typeof Output.Type
}
