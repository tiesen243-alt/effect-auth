import * as Schema from 'effect/Schema'

import { Session } from '@/domain/entities/session.entity'
import { ApiResponse, Pagination } from '@/shared/schema'

export class ListSessionDto extends ApiResponse<ListSessionDto>()(
  'application/dtos/auth/ListSessionDto',
  {
    message: 'Sessions retrieved successfully',
    data: Schema.Struct({
      sessions: Schema.Array(Session),
      meta: Pagination.Output,
    }),
  }
) {}

export namespace ListSessionDto {
  export const { Input } = Pagination
  export type Input = typeof Input.Type

  export const Output = ListSessionDto.fields.data
  export type Output = typeof Output.Type
}
