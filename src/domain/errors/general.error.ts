import { ApiResponse } from '@/shared/schema'

export class NotFound extends ApiResponse<NotFound>()(
  'domain/errors/NotFound',
  {
    status: 404,
    message: 'The requested resource could not be found.',
  }
) {}
