import type { Effect } from 'effect/Effect'
import type { Redacted } from 'effect/Redacted'

import * as Context from 'effect/Context'

import type { InvalidChallengeToken } from '@/domain/errors/challenge.error'

export class ChallengeService extends Context.Service<
  ChallengeService,
  {
    readonly verify: (
      token: Redacted,
      action?: string
    ) => Effect<void, InvalidChallengeToken>
  }
>()('application/ports/services/ChallengeService') {}
