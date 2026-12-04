import { ApiResponse } from '@/shared/schema'

export class EmailSendError extends ApiResponse<EmailSendError>()(
  'domain/errors/EmailSendError',
  {
    status: 502,
    message: 'Failed to send email',
  }
) {}
