import { ApiResponse } from '@/shared/schema'

export class InvalidVerificationToken extends ApiResponse<InvalidVerificationToken>()(
  'domain/InvalidVerificationToken',
  {
    status: 400,
    message: 'The verification token is invalid or has expired',
  }
) {}

export class UserAlreadyExits extends ApiResponse<UserAlreadyExits>()(
  'domain/UserAlreadyExit',
  {
    status: 409,
    message: 'A user with this username or email already exists',
  }
) {}

export class Unauthorized extends ApiResponse<Unauthorized>()(
  'domain/Unauthorized',
  {
    status: 401,
    message: 'Unauthorized',
  }
) {}
