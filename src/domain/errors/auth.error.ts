import { ApiResponse } from '@/shared/schema'

export class InvalidVerificationToken extends ApiResponse<InvalidVerificationToken>()(
  'domain/errors/InvalidVerificationToken',
  {
    status: 400,
    message: 'The verification token is invalid or has expired',
  }
) {}

export class Unauthorized extends ApiResponse<Unauthorized>()(
  'domain/errors/Unauthorized',
  {
    status: 401,
    message: 'Unauthorized',
  }
) {}

export class UserAlreadyExits extends ApiResponse<UserAlreadyExits>()(
  'domain/errors/UserAlreadyExit',
  {
    status: 409,
    message: 'A user with this username or email already exists',
  }
) {}
