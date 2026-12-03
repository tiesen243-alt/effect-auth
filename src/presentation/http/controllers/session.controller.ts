import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'

import { NotImplUseCase } from '@/application/use-cases/not-impl.use-case'
import { Api } from '@/presentation/api'

export const SessionController = HttpApiBuilder.group(
  Api,
  'session',
  (handlers) => handlers.handleAll(() => NotImplUseCase.use((s) => s.execute()))
)
