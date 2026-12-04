import { Redacted } from 'effect'
import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import { Field } from 'effect/ui/kit/Field'
import { Fieldset } from 'effect/ui/kit/Fieldset'
import { ToastProvider } from 'effect/ui/kit/Toast'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { ForgotPasswordDto } from '@/application/dtos/passowrd/forgot-password.dto'
import { ApiClient } from '@/presentation/api/index.client'
import { Button } from '@/presentation/views/components/ui/button'
import {
  FieldRoot,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldDescription,
  FieldError,
} from '@/presentation/views/components/ui/field'
import { Input } from '@/presentation/views/components/ui/input'
import { AppRoute } from '@/presentation/views/routes'
import { RenderTurnstile, TurnstileSubscription } from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const ForgotPasswordValidation = Validation.make(
  {
    email: {
      required: 'Email is required',
      rules: [
        Validation.Rule.fromSchema(
          ForgotPasswordDto.Input.fields.email,
          'Please enter a valid email address'
        ),
      ],
    },
    challenge: {
      value: Schema.Redacted(Schema.String),
      required: '',
    },
  },
  { mode: 'onBlur', errors: 'all' }
)

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

const ForgotPasswordFormMessage = UiSchema.TaggedEnum({
  UpdatedEmail: {
    name: Schema.Literal('email'),
    value: Schema.String,
  },

  UpdatedChallenge: {
    name: Schema.Literal('challenge'),
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededForgotPassword: {
    message: Schema.String,
  },

  FailedForgotPassword: {
    message: Schema.String,
  },
})

// ---------------------------------------------------------------------------
// Forgot password command
// ---------------------------------------------------------------------------

export class ForgotPassword extends Command.Service<ForgotPassword>()(
  'presentation/views/pages/auth/ForgotPassword',
  {
    args: ForgotPasswordDto.Input,
    success: ForgotPasswordFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return (payload) =>
        apiClient.password.forgot({ payload }).pipe(
          Effect.match({
            onSuccess: ({ message }) =>
              ForgotPasswordFormMessage.SucceededForgotPassword({
                message,
              }),

            onFailure: ({ message }) =>
              ForgotPasswordFormMessage.FailedForgotPassword({
                message,
              }),
          })
        )
    })
  )
}

const validateForgotPassword = (
  form: typeof ForgotPasswordValidation.State.Type
) => ForgotPasswordValidation.validate(form, {})

// ---------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------

const ForgotPasswordFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/ForgotPasswordForm',

  model: Schema.Struct({
    form: ForgotPasswordValidation.State,
    submitting: Schema.Boolean,
  }),

  message: ForgotPasswordFormMessage,

  queries: {},
}).make({
  init: ($) =>
    $.set({
      form: ForgotPasswordValidation.init({
        email: '',
        challenge: Redacted.make(''),
      }),
      submitting: false,
    }).run(RenderTurnstile.make({ action: 'forgot-password' })),

  update: {
    UpdatedEmail: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => ForgotPasswordValidation.change(form, name, value),
          }),

    UpdatedChallenge: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => ForgotPasswordValidation.change(form, name, value),
          }),

    SubmittedForm: ($) => {
      const form = ForgotPasswordValidation.submit($.model.form)

      return Option.match(validateForgotPassword(form).value, {
        onNone: () => $.evolve({ form }),

        onSome: (values) =>
          $.model.submitting
            ? $.model
            : $.set({ form, submitting: true }).run(
                ForgotPassword.make({
                  email: values.email,
                })
              ),
      })
    },

    SucceededForgotPassword: ($, { message }) =>
      $.evolve({ submitting: false }).send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: 'forgot-password-success',
          type: 'success',
          title: message,
        },
      }),

    FailedForgotPassword: ($, { message }) =>
      $.evolve({ submitting: false }).send(ToastProvider, {
        _tag: 'RequestedAdd',
        toast: {
          id: 'forgot-password-failed',
          type: 'error',
          title: message,
        },
      }),
  },

  subscriptions: () => [
    TurnstileSubscription({
      onSuccess: (token) =>
        ForgotPasswordFormMessage.UpdatedChallenge({
          name: 'challenge',
          value: Redacted.make(token),
        }),
      onError: () =>
        ForgotPasswordFormMessage.UpdatedChallenge({
          name: 'challenge',
          value: Redacted.make(''),
        }),
    }),
  ],

  view: (h, model) => {
    const { fields } = validateForgotPassword(model.form)

    return h.form
      .attr('novalidate', '')
      .on('submit', ForgotPasswordFormMessage.SubmittedForm())
      .children(
        Fieldset(h, {
          props: {
            disabled: model.submitting,
          },

          view: (fieldset) =>
            FieldSet(h, fieldset).children(
              FieldLegend(h, fieldset).children('Forgot password'),

              FieldDescription(h, fieldset).children(
                'Enter your email address and we will send you a link to reset your password.'
              ),

              FieldGroup(h).children(
                Field(h, {
                  key: 'email',
                  props: {
                    invalid: fields.email._tag === 'Invalid',
                  },

                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children('Email'),

                      field.control(
                        Input(h, {
                          props: {
                            value: fields.email.value,
                          },

                          onUpdate: (e) =>
                            ForgotPasswordFormMessage.UpdatedEmail({
                              name: 'email',
                              value: e.value,
                            }),
                        })
                          .attr('type', 'email')
                          .attr('placeholder', 'yuurei@example.com')
                          .attr('autocomplete', 'email')
                      ),

                      fields.email._tag === 'Invalid' &&
                        FieldError(h, field, {
                          errors: fields.email.errors,
                        })
                    ),
                }),

                h.div.id('turnstile-container'),

                Field(h, {
                  key: 'submit',
                  view: (field) =>
                    FieldRoot(h, field).children(
                      Button(h, {
                        props: {
                          type: 'submit',
                        },
                      }).children(
                        model.submitting ? 'Sending...' : 'Send reset link'
                      )
                    ),
                })
              ),

              FieldDescription(h, fieldset).children(
                'Remember your password? ',
                h.a
                  .attr('href', AppRoute.Login.href())
                  .attr('tabIndex', '-1')
                  .children('Back to login')
              )
            ),
        }),

        h.el('scrip')
      )
  },
})

// ---------------------------------------------------------------------------
// Form with dependencies
// ---------------------------------------------------------------------------

export const ForgotPasswordForm = Component.provide(ForgotPasswordFormNoDeps, [
  ForgotPassword.layer,
  RenderTurnstile.layer,
])
