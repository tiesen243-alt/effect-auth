import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class OAuthDto extends ApiResponse<OAuthDto>()(
  'application/dtos/auth/OAuthDto',
  {
    message: 'OAuth callback successful',
    data: Schema.Struct({
      accessToken: Schema.String,
      refreshToken: Schema.String,
      expiresAt: Schema.Date,
    }),
  }
) {}

export namespace OAuthDto {
  export const Params = Schema.Struct({
    provider: Schema.String,
  })
  export type Params = typeof Params.Type

  export const Query = Schema.Struct({
    state: Schema.optional(Schema.String),
    code: Schema.optional(Schema.String),
    redirect: Schema.optional(Schema.String),
    link: Schema.optional(Schema.Literals(['true', 'false'])),
  })
  export type Query = typeof Query.Type

  export const Output = OAuthDto.fields.data
  export type Output = typeof Output.Type
}
