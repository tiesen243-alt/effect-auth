import * as Schema from 'effect/Schema'

import { SessionId } from '@/domain/entities/session.entity'
import { ApiResponse } from '@/shared/schema'

export class RevokeSessionDto extends ApiResponse<RevokeSessionDto>()(
  'application/dtos/auth/RevokeSessionDto',
  {
    message: 'Session retrieved successfully',
  }
) {}

export namespace RevokeSessionDto {
  export const Input = Schema.Struct({
    id: SessionId,
  })
  export type Input = typeof Input.Type

  export const Output = RevokeSessionDto.fields.data
  export type Output = typeof Output.Type
}
