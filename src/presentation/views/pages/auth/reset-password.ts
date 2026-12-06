import * as Effect from 'effect/Effect'
import * as Equal from 'effect/Equal'
import * as Option from 'effect/Option'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import { Field } from 'effect/ui/kit/Field'
import { Fieldset } from 'effect/ui/kit/Fieldset'
import { ToastProvider } from 'effect/ui/kit/Toast'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { ResetPasswordDto } from '@/application/dtos/password/reset-password.dto'
import { ApiClient } from '@/presentation/api/index.client'
import { PublicLayout } from '@/presentation/views/components/layouts/public.layout'
import { Button } from '@/presentation/views/components/ui/button'
import {
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldRoot,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { Input } from '@/presentation/views/components/ui/input'
import { GuestRoute } from '@/presentation/views/routes'
import {
  RenderTurnstile,
  TurnstileContainerRef,
  TurnstileMessageEnum,
} from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const ResetPasswordValidation = Validation.make(
  {
    token: {
      value: Schema.Redacted(Schema.String),
      required: 'Reset token is required',
    },

    password: {
      value: Schema.Redacted(Schema.String),
      required: 'Password is required',
      rules: [
        Validation.Rule.fromSchema(
          ResetPasswordDto.Input.fields.password,
          'Password not strong enough'
        ),
      ],
    },

    confirm: {
      value: Schema.Redacted(Schema.String),
      required: 'Confirm your password',
      rules: [
        [
          (confirm, values) => Equal.equals(confirm, values.password),
          'Passwords must match',
        ],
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

const ResetPasswordFormMessage = UiSchema.TaggedEnum({
  UpdatedPassword: {
    field: Schema.Literals(['password', 'confirm']),
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededResetPassword: {
    message: Schema.String,
  },

  FailedResetPassword: {
    message: Schema.String,
  },

  ...TurnstileMessageEnum,
})

const ResetPasswordFormEvents = UiSchema.TaggedEnum({
  ResetPasswordCompleted: {},
})

// ---------------------------------------------------------------------------
// Reset password command
// ---------------------------------------------------------------------------

export class ResetPassword extends Command.Service<ResetPassword>()(
  'presentation/views/pages/auth/ResetPassword',
  {
    args: ResetPasswordDto.Input,
    success: ResetPasswordFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient

      return (payload) =>
        api.password.reset({ payload }).pipe(
          Effect.match({
            onSuccess: ({ message }) =>
              ResetPasswordFormMessage.SucceededResetPassword({
                message,
              }),

            onFailure: ({ message }) =>
              ResetPasswordFormMessage.FailedResetPassword({
                message,
              }),
          })
        )
    })
  )
}

const validateResetPassword = (
  form: typeof ResetPasswordValidation.State.Type
) => ResetPasswordValidation.validate(form, {})

// ---------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------

const ResetPasswordFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/ResetPasswordForm',

  props: Schema.Struct({
    route: GuestRoute,
  }),

  model: Schema.Struct({
    form: ResetPasswordValidation.State,
    submitting: Schema.Boolean,
    route: GuestRoute,
  }),

  message: ResetPasswordFormMessage,
  events: ResetPasswordFormEvents,
}).make({
  init: ($) => {
    const { route } = $.props
    const token = route._tag === 'ResetPassword' ? route.search.token : ''

    return $.set({
      form: ResetPasswordValidation.init({
        token: Redacted.make(token),
        password: Redacted.make(''),
        confirm: Redacted.make(''),
        challenge: Redacted.make(''),
      }),
      submitting: false,
      route,
    }).run(RenderTurnstile.make({ action: 'reset-password' }))
  },

  update: {
    UpdatedPassword: ($, { field, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => ResetPasswordValidation.change(form, field, value),
          }),

    SubmittedForm: ($) => {
      const form = ResetPasswordValidation.submit($.model.form)

      return Option.match(validateResetPassword(form).value, {
        onNone: () => $.evolve({ form }),

        onSome: (values) =>
          $.model.submitting
            ? $.model
            : $.evolve({
                form,
                submitting: true,
              }).run(ResetPassword.make(values)),
      })
    },

    SucceededResetPassword: ($, { message }) =>
      $.evolve({
        submitting: false,
        form: (form) =>
          ResetPasswordValidation.change(form, 'challenge', Redacted.make('')),
      })
        .emit(ResetPasswordFormEvents.ResetPasswordCompleted())
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'reset-password-success',
            type: 'success',
            title: message,
          },
        }),

    FailedResetPassword: ($, { message }) =>
      $.evolve({ submitting: false })
        .run(RenderTurnstile.make({ action: 'reset-password' }))
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'reset-password-failed',
            type: 'error',
            title: message,
          },
        }),

    SucceededTurnstile: ($, { token }) =>
      $.evolve({
        form: (form) =>
          ResetPasswordValidation.change(
            form,
            'challenge',
            Redacted.make(token)
          ),
      }),

    FailedTurnstile: ($) => $.model,
  },

  view: (h, model) => {
    const { fields } = validateResetPassword(model.form)

    return PublicLayout(h, { route: model.route }).children(
      h.form
        .attr('novalidate', '')
        .on('submit', ResetPasswordFormMessage.SubmittedForm())
        .children(
          Fieldset(h, {
            props: {
              disabled: model.submitting,
            },

            view: (fieldset) =>
              FieldSet(h, fieldset).children(
                FieldLegend(h, fieldset).children('Reset your password'),

                FieldDescription(h, fieldset).children(
                  'Enter your new password to regain access to your account.'
                ),

                FieldGroup(h).children(
                  Field(h, {
                    key: 'password',
                    props: {
                      invalid: fields.password._tag === 'Invalid',
                    },

                    view: (field) =>
                      FieldRoot(h, field).children(
                        FieldLabel(h, field).children('New password'),

                        field.control(
                          Input(h, {
                            props: {
                              value: Redacted.value(fields.password.value),
                            },

                            onUpdate: (e) =>
                              ResetPasswordFormMessage.UpdatedPassword({
                                field: 'password',
                                value: Redacted.make(e.value),
                              }),
                          })
                            .attr('type', 'password')
                            .attr('placeholder', 'Enter your new password')
                            .attr('autocomplete', 'new-password')
                        ),

                        fields.password._tag === 'Invalid' &&
                          FieldError(h, field, {
                            errors: fields.password.errors,
                          })
                      ),
                  }),

                  Field(h, {
                    key: 'confirm',
                    props: {
                      invalid: fields.confirm._tag === 'Invalid',
                    },

                    view: (field) =>
                      FieldRoot(h, field).children(
                        FieldLabel(h, field).children('Confirm new password'),

                        field.control(
                          Input(h, {
                            props: {
                              value: Redacted.value(fields.confirm.value),
                            },

                            onUpdate: (e) =>
                              ResetPasswordFormMessage.UpdatedPassword({
                                field: 'confirm',
                                value: Redacted.make(e.value),
                              }),
                          })
                            .attr('type', 'password')
                            .attr('placeholder', 'Re-enter your new password')
                            .attr('autocomplete', 'new-password')
                        ),

                        fields.confirm._tag === 'Invalid' &&
                          FieldError(h, field, {
                            errors: fields.confirm.errors,
                          })
                      ),
                  }),

                  h.div.ref(TurnstileContainerRef),

                  Button(h, {
                    props: {
                      type: 'submit',
                      disabled: fields.challenge.empty,
                    },
                  }).children(
                    model.submitting ? 'Resetting...' : 'Reset password'
                  )
                )
              ),
          })
        )
    )
  },
})

// ---------------------------------------------------------------------------
// Form with dependencies
// ---------------------------------------------------------------------------

export const ResetPasswordForm = Component.provide(ResetPasswordFormNoDeps, [
  ResetPassword.layer,
  RenderTurnstile.layer,
])
