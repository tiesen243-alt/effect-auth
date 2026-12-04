import { cn } from 'cn'
import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { ApiClient } from '@/presentation/api/index.client'
import { Button } from '@/presentation/views/components/ui/button'
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { AppRoute } from '@/presentation/views/routes'

// ---------------------------------------------------------------------------
// The service the form calls
// ---------------------------------------------------------------------------

class VerifyRejected extends Schema.TaggedError<VerifyRejected>()(
  'presentation/views/pages/auth/VerifyRejected',
  {
    field: Schema.Literals(['email', 'password']),
    message: Schema.String,
  }
) {}

// ---------------------------------------------------------------------------
// The rules
// ---------------------------------------------------------------------------

const VerifyValidation = Validation.make(
  {
    token: {
      value: Schema.Redacted(Schema.String),
      required: 'Token is required',
      rules: [],
    },
  },
  { mode: 'onSubmit', errors: 'all' }
)

// ---------------------------------------------------------------------------
// The credentials check and the submit
// ---------------------------------------------------------------------------

const VerifyFormMessage = UiSchema.TaggedEnum({
  SubmittedForm: {},

  SucceededVerify: {},
  FailedVerify: {
    field: VerifyRejected.fields.field,
    message: Schema.String,
  },
})

const VerifyFormEvents = UiSchema.TaggedEnum({
  LogedIn: {},
})

export class Verify extends Command.Service<Verify>()(
  'presentation/views/pages/auth/Verify',
  {
    args: {
      token: Schema.Redacted(Schema.String),
    },
    success: VerifyFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return (payload) =>
        Effect.match(apiClient.auth['verify-email']({ payload }), {
          onSuccess: () => VerifyFormMessage.SucceededVerify(),
          onFailure: ({ message }) =>
            VerifyFormMessage.FailedVerify({ field: 'password', message }),
        })
    })
  )
}

const validateVerify = (form: typeof VerifyValidation.State.Type) =>
  VerifyValidation.validate(form, {})

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

export const VerifyForm = Html.component({
  name: 'presentation/views/pages/auth/VerifyForm',

  props: Schema.Struct({ route: AppRoute }),

  model: Schema.Struct({
    form: VerifyValidation.State,
    submitting: Schema.Boolean,
  }),

  message: VerifyFormMessage,
  events: VerifyFormEvents,

  queries: {},
})
  .make({
    init: ($) => {
      const { route } = $.props
      const token = route._tag === 'Verify' ? route.search.token : ''

      return {
        form: VerifyValidation.init({ token: Redacted.make(token) }),
        submitting: false,
      }
    },
    update: {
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

      SucceededVerify: ($) =>
        $.evolve({ submitting: false }).emit(VerifyFormEvents.LogedIn()),
      FailedVerify: ($, { message }) => ({
        token: Redacted.make(''),
        submitting: false,
        form: VerifyValidation.reject($.model.form, { token: [message] }),
      }),
    },
    view: (h, model) =>
      h.main.class(cn('container flex-1 py-4')).children(
        h.form
          .attr('novalidate', '')
          .on('submit', VerifyFormMessage.SubmittedForm())
          .children(
            FieldSet(h).children(
              FieldLegend(h).children('Verify your email'),
              FieldDescription(h).children(
                'You’re one step away! Verify your email address to complete your account setup.'
              ),
              FieldGroup(h).children(
                Button(h, {
                  props: { type: 'submit', disabled: model.submitting },
                }).children(model.submitting ? 'Verifying...' : 'Verify')
              )
            )
          )
      ),
  })
  .pipe(Component.provide(Verify.layer))
