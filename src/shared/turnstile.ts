import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Renderer from 'effect/ui/Renderer'
import * as UiSchema from 'effect/ui/UiSchema'

export const TurnstileContainerRef = Renderer.ref<HTMLDivElement>(
  'turnstile-container'
)

export const TurnstileMessageEnum = {
  SucceededTurnstile: { token: Schema.String },
  FailedTurnstile: {},
}

const TurnstileMessage = UiSchema.TaggedEnum(TurnstileMessageEnum)

export class RenderTurnstile extends Command.Service<RenderTurnstile>()(
  'shared/RenderTurnstile',
  { args: { action: Schema.String }, success: TurnstileMessage }
) {
  public static readonly layer = this.toLayer(
    Effect.fn(function* ({ action }) {
      const refs = yield* Renderer.Refs

      const ready = window.turnstileReady
      if (!ready) return TurnstileMessage.FailedTurnstile()

      yield* Effect.promise(() => ready)
      const container = yield* refs.lookup(TurnstileContainerRef)
      if (container._tag === 'None') return TurnstileMessage.FailedTurnstile()

      return yield* Effect.callback<typeof TurnstileMessage.Type>((resume) => {
        const widgetId = window.turnstile?.render(container.value, {
          sitekey: `${import.meta.env.VITE_TURNSTILE_SITE_KEY}`,
          action,
          callback: (token) =>
            resume(
              Effect.succeed(TurnstileMessage.SucceededTurnstile({ token }))
            ),
          'expired-callback': () =>
            resume(Effect.succeed(TurnstileMessage.FailedTurnstile())),
          'error-callback': () =>
            resume(Effect.succeed(TurnstileMessage.FailedTurnstile())),
        })

        if (!widgetId)
          return resume(Effect.succeed(TurnstileMessage.FailedTurnstile()))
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

declare global {
  interface Window {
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
