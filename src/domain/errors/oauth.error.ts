import * as Schema from 'effect/Schema'

import { ApiResponse } from '@/shared/schema'

export class ProviderNotSupported extends ApiResponse<ProviderNotSupported>()(
  'domain/errors/ProviderNotSupported',
  {
    status: 400,
    message: 'OAuth provider is not supported',
    data: Schema.Struct({
      provider: Schema.String,
    }),
  }
) {}

export class InvalidParameter extends ApiResponse<InvalidParameter>()(
  'domain/errors/InvalidParameter',
  {
    status: 400,
    message: 'Invalid request parameter',
  }
) {}
