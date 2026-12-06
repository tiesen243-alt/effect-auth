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
type TurnstileResult = typeof TurnstileMessage.Type

let widgetId: string | undefined
let renderedContainer: HTMLElement | undefined

let currentResume: ((result: TurnstileResult) => void) | undefined

const complete = (result: TurnstileResult) => {
  const resume = currentResume
  currentResume = undefined
  resume?.(result)
}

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
      if (container._tag === 'None') {
        return TurnstileMessage.FailedTurnstile()
      }

      const element = container.value
      const { turnstile } = window

      if (!turnstile) {
        return TurnstileMessage.FailedTurnstile()
      }

      return yield* Effect.callback<TurnstileResult>((resume) => {
        currentResume = (result) => resume(Effect.succeed(result))

        if (widgetId && renderedContainer === element) {
          turnstile.reset(widgetId)
          return Effect.sync(() => {
            currentResume = undefined
          })
        }

        if (widgetId) {
          turnstile.remove(widgetId)
          widgetId = undefined
          renderedContainer = undefined
        }

        const id = turnstile.render(element, {
          sitekey: `${import.meta.env.VITE_TURNSTILE_SITE_KEY}`,
          action,

          callback: (token) => {
            complete(TurnstileMessage.SucceededTurnstile({ token }))
          },

          'expired-callback': () => {
            complete(TurnstileMessage.FailedTurnstile())
          },

          'error-callback': () => {
            complete(TurnstileMessage.FailedTurnstile())
          },
        })

        if (!id) return complete(TurnstileMessage.FailedTurnstile())

        widgetId = id
        renderedContainer = element

        return Effect.sync(() => {
          currentResume = undefined
        })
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
