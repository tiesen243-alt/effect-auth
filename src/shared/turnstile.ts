import { Effect } from 'effect'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Subscription from 'effect/ui/Subscription'

declare global {
  interface Window {
    onTurnstileSuccess: (token: string) => void
    onTurnstileExpired: () => void

    onTurnstileLoad: () => void
    turnstileReady?: Promise<void>

    turnstile?: {
      render: (
        container: string | HTMLElement,
        options: {
          sitekey: string
          action: string
          callback: (token: string) => void
          'expired-callback': () => void
          'error-callback'?: (error: string) => void
        }
      ) => string
      remove: (widgetId: string) => void
      reset: (widgetId: string) => void
    }
  }
}

// oxlint-disable-next-line typescript/no-unnecessary-type-parameters typescript/no-unnecessary-type-parameters
export const TurnstileSubscription = <State, Msg, R = never>(opts: {
  onSuccess: (token: string) => Msg
  onError: () => Msg
}) =>
  Subscription.direct<State, Msg, R>(
    'shared/TurnstileSubscription',
    undefined,
    undefined as State,
    (_context, controls) => {
      const previousSuccess = window.onTurnstileSuccess
      const previousExpired = window.onTurnstileExpired

      window.onTurnstileSuccess = (token) =>
        controls.emit(opts.onSuccess(token))

      window.onTurnstileExpired = () => controls.emit(opts.onError())

      return () => {
        window.onTurnstileSuccess = previousSuccess
        window.onTurnstileExpired = previousExpired
      }
    }
  )

export class RenderTurnstile extends Command.Service<RenderTurnstile>()(
  'shared/RenderTurnstile',
  {
    args: { action: Schema.String },
  }
) {
  public static readonly layer = this.toLayer(({ action }) =>
    Effect.gen(function* () {
      const ready = window.turnstileReady
      if (!ready) return

      yield* Effect.promise(() => ready)

      const container = document.getElementById('turnstile-container')
      if (!container || !window.turnstile) return

      window.turnstile.render(container, {
        sitekey: `${import.meta.env.VITE_TURNSTILE_SITE_KEY}`,
        action,
        callback: window.onTurnstileSuccess,
        'expired-callback': window.onTurnstileExpired,
      })
    })
  )
}

export const loadTurnstile = () => {
  if (typeof window === 'undefined') return
  if (window.turnstileReady !== undefined) return

  // oxlint-disable-next-line promise/avoid-new
  window.turnstileReady = new Promise((resolve) => {
    window.onTurnstileLoad = resolve
  })
}
