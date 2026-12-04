import { ApiResponse } from '@/shared/schema'

export class InvalidChallengeToken extends ApiResponse<InvalidChallengeToken>()(
  'domain/errors/InvalidChallengeToken',
  {
    status: 400,
    message: 'The challenge token is invalid or has expired',
  }
) {}
