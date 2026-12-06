import { ApiResponse } from '@/shared/schema'

export class SessionNotFound extends ApiResponse<SessionNotFound>()(
  'domain/errors/SessionNotFound',
  {
    status: 404,
    message: 'Session not found',
  }
) {}
