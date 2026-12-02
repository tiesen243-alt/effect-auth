import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { Api } from '@/presentation/api'

export const TwoFactorHandler = HttpApiBuilder.group(Api, '2fa', (handlers) =>
  handlers.handleAll(() => NotImplUseCase.use((s) => s.execute()))
)
