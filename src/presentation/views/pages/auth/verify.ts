import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import { Fieldset } from 'effect/ui/kit/Fieldset'
import { ToastProvider } from 'effect/ui/kit/Toast'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { VerifyEmailDto } from '@/application/dtos/auth/verify-email.dto'
import { ApiClient } from '@/presentation/api/index.client'
import { PublicLayout } from '@/presentation/views/components/layouts/public.layout'
import { Button } from '@/presentation/views/components/ui/button'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { GuestRoute } from '@/presentation/views/routes'
import {
  RenderTurnstile,
  TurnstileContainerRef,
  TurnstileMessageEnum,
} from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const VerifyValidation = Validation.make(
  {
    token: {
      value: Schema.Redacted(Schema.String),
      required: 'Token is required',
    },
    challenge: {
      value: Schema.Redacted(Schema.String),
      required: '',
    },
  },
  { mode: 'onSubmit', errors: 'all' }
)

// ---------------------------------------------------------------------------
// Messages & Events
// ---------------------------------------------------------------------------

const VerifyFormMessage = UiSchema.TaggedEnum({
  SubmittedForm: {},

  SucceededVerify: {
    message: Schema.String,
  },

  FailedVerify: {
    message: Schema.String,
  },

  ...TurnstileMessageEnum,
})

const VerifyFormEvents = UiSchema.TaggedEnum({
  VerifiedEmail: {},
})

// ---------------------------------------------------------------------------
// Verify command
// ---------------------------------------------------------------------------

export class Verify extends Command.Service<Verify>()(
  'presentation/views/pages/auth/Verify',
  {
    args: VerifyEmailDto.Input,
    success: VerifyFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient
      return (payload) =>
        api.auth['verify-email']({ payload }).pipe(
          Effect.match({
            onSuccess: ({ message }) =>
              VerifyFormMessage.SucceededVerify({ message }),

            onFailure: ({ message }) =>
              VerifyFormMessage.FailedVerify({ message }),
          })
        )
    })
  )
}

const validateVerify = (form: typeof VerifyValidation.State.Type) =>
  VerifyValidation.validate(form, {})

// ---------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------

const VerifyFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/VerifyForm',

  props: Schema.Struct({
    route: GuestRoute,
  }),

  model: Schema.Struct({
    form: VerifyValidation.State,
    submitting: Schema.Boolean,
    route: GuestRoute,
  }),

  message: VerifyFormMessage,
  events: VerifyFormEvents,
}).make({
  init: ($) => {
    const { route } = $.props
    const token = route._tag === 'Verify' ? route.search.token : ''

    return $.set({
      form: VerifyValidation.init({
        token: Redacted.make(token),
        challenge: Redacted.make(''),
      }),
      submitting: false,
      route,
    }).run(RenderTurnstile.make({ action: 'verify-email' }))
  },

  update: {
    SubmittedForm: ($) => {
      const form = VerifyValidation.submit($.model.form)
      return Option.match(validateVerify(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: (values) =>
          $.model.submitting
            ? $.model
            : $.evolve({ form, submitting: true }).run(Verify.make(values)),
      })
    },

    SucceededVerify: ($, { message }) =>
      $.evolve({
        submitting: false,
        form: (form) =>
          VerifyValidation.change(form, 'challenge', Redacted.make('')),
      })
        .emit(VerifyFormEvents.VerifiedEmail())
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'verify-success',
            type: 'success',
            title: message,
          },
        }),

    FailedVerify: ($, { message }) =>
      $.evolve({ submitting: false })
        .run(RenderTurnstile.make({ action: 'verify-email' }))
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'verify-failed',
            type: 'error',
            title: message,
          },
        }),

    SucceededTurnstile: ($, { token }) =>
      $.evolve({
        form: (form) =>
          VerifyValidation.change(form, 'challenge', Redacted.make(token)),
      }),

    FailedTurnstile: ($) => $.model,
  },

  view: (h, model) => {
    const { fields } = validateVerify(model.form)

    return PublicLayout(h, { route: model.route }).children(
      h.form
        .attr('novalidate', '')
        .on('submit', VerifyFormMessage.SubmittedForm())
        .children(
          Fieldset(h, {
            props: {
              disabled: model.submitting,
            },

            view: (fieldset) =>
              FieldSet(h, fieldset).children(
                FieldLegend(h, fieldset).children('Verify your email'),

                FieldDescription(h, fieldset).children(
                  'You’re one step away! Verify your email address to complete your account setup.'
                ),

                h.div.ref(TurnstileContainerRef),

                FieldGroup(h).children(
                  Button(h, {
                    props: {
                      type: 'submit',
                      disabled: fields.challenge.empty,
                    },
                  }).children(model.submitting ? 'Verifying...' : 'Verify')
                )
              ),
          })
        )
    )
  },
})

export const VerifyForm = Component.provide(VerifyFormNoDeps, [
  Verify.layer,
  RenderTurnstile.layer,
])
