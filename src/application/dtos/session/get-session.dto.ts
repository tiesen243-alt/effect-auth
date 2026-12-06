import * as Schema from 'effect/Schema'

import { Session, SessionId } from '@/domain/entities/session.entity'
import { ApiResponse } from '@/shared/schema'

export class GetSessionDto extends ApiResponse<GetSessionDto>()(
  'application/dtos/auth/GetSessionDto',
  {
    message: 'Session retrieved successfully',
    data: Session,
  }
) {}

export namespace GetSessionDto {
  export const Input = Schema.Struct({
    id: SessionId,
  })
  export type Input = typeof Input.Type

  export const Output = GetSessionDto.fields.data
  export type Output = typeof Output.Type
}
