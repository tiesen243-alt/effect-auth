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
import { Button } from '@/presentation/views/components/ui/button'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { AppRoute } from '@/presentation/views/routes'
import { RenderTurnstile, TurnstileSubscription } from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const VerifyValidation = Validation.make(
  {
    token: {
      value: Schema.Redacted(Schema.String),
      required: 'Token is required',
      rules: [],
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
  UpdatedChallegen: {
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededVerify: {
    message: Schema.String,
  },

  FailedVerify: {
    message: Schema.String,
  },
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
    route: AppRoute,
  }),

  model: Schema.Struct({
    form: VerifyValidation.State,
    submitting: Schema.Boolean,
  }),

  message: VerifyFormMessage,
  events: VerifyFormEvents,

  queries: {},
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
    }).run(RenderTurnstile.make({ action: 'verify-email' }))
  },

  update: {
    UpdatedChallegen: ($, { value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => VerifyValidation.change(form, 'challenge', value),
          }),

    SubmittedForm: ($) => {
      const form = VerifyValidation.submit($.model.form)

      return Option.match(validateVerify(form).value, {
        onNone: () => $.evolve({ form }),

        onSome: (payload) =>
          $.model.submitting
            ? $.model
            : $.set({ form, submitting: true }).run(Verify.make(payload)),
      })
    },

    SucceededVerify: ($, { message }) =>
      $.evolve({ submitting: false })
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
      $.evolve({ submitting: false }).send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: 'verify-failed',
          type: 'error',
          title: message,
        },
      }),
  },

  subscriptions: () => [
    TurnstileSubscription({
      onSuccess: (token) =>
        VerifyFormMessage.UpdatedChallegen({ value: Redacted.make(token) }),
      onError: () =>
        VerifyFormMessage.UpdatedChallegen({ value: Redacted.make('') }),
    }),
  ],

  view: (h, model) =>
    h.main.class('flex flex-1 items-center justify-center').children(
      h.form
        .attr('novalidate', '')
        .on('submit', VerifyFormMessage.SubmittedForm())
        .class('rounded-md border bg-card p-4')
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

                h.div.id('turnstile-container'),

                FieldGroup(h).children(
                  Button(h, {
                    props: {
                      type: 'submit',
                    },
                  }).children(model.submitting ? 'Verifying...' : 'Verify')
                )
              ),
          })
        )
    ),
})

export const VerifyForm = Component.provide(VerifyFormNoDeps, [
  Verify.layer,
  RenderTurnstile.layer,
])
