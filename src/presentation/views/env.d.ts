import type * as AtomRegistry from 'effect/reactivity/AtomRegistry'

declare module 'effect/ui/Command' {
  interface FrameworkServices {
    readonly AtomRegistry: AtomRegistry.AtomRegistry
  }
}
