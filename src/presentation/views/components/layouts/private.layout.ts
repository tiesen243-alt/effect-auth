import type * as Html from 'effect/ui/html/Html'

import type { SessionWithUser } from '@/domain/types'
import type { PrivateRoute } from '@/presentation/views/routes'

export const PrivateLayout = <M>(
  h: Html.H<M>,
  _options: {
    readonly route: PrivateRoute
    readonly session: SessionWithUser['user']
  }
) =>
  h.main.class('min-h-[calc(100dvh-4rem)] flex items-center justify-center p-4')
