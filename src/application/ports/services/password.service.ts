import type { Effect } from 'effect/Effect'

import * as Context from 'effect/Context'

export class PasswordService extends Context.Service<
  PasswordService,
  {
    readonly hash: (password: string) => Effect<string>

    readonly verify: (
      password: string,
      hashedPassword: string
    ) => Effect<boolean>
  }
>()('application/ports/PasswordService') {}

export namespace PasswordService {
  export interface ScryptConfig {
    secret?: string
    dkLen?: number
    N?: number
    r?: number
    p?: number
    maxmem?: number
  }

  export interface Argon2Config {
    secret?: string
    algorithm?: 'argon2d' | 'argon2i' | 'argon2id'
    parallelism?: number
    tagLength?: number
    memory?: number
    passes?: number
  }
}
