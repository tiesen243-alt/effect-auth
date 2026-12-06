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

import { RegisterDto } from '@/application/dtos/auth/register.dto'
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
import {
  RenderTurnstile,
  TurnstileContainerRef,
  TurnstileMessageEnum,
} from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const RegisterValidation = Validation.make(
  {
    username: {
      required: 'Username is required',
      rules: [
        Validation.Rule.fromSchema(
          RegisterDto.Input.fields.username,
          'Please enter a valid username'
        ),
      ],
    },
    email: {
      required: 'Email is required',
      rules: [
        Validation.Rule.fromSchema(
          RegisterDto.Input.fields.email,
          'Please enter a valid email address'
        ),
      ],
    },
    password: {
      value: Schema.Redacted(Schema.String),
      required: 'Password is required',
      rules: [
        Validation.Rule.fromSchema(
          RegisterDto.Input.fields.password,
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

const TextFieldName = Schema.Literals(['username', 'email'])
const SecretFieldName = Schema.Literals(['password', 'confirm', 'challenge'])

const RegisterFormMessage = UiSchema.TaggedEnum({
  UpdatedField: {
    name: TextFieldName,
    value: Schema.String,
  },
  UpdatedSecret: {
    name: SecretFieldName,
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededRegister: {
    message: Schema.String,
  },
  FailedRegister: {
    message: Schema.String,
  },

  ...TurnstileMessageEnum,
})

const RegisterFormEvents = UiSchema.TaggedEnum({
  RegistedIn: {},
})

// ---------------------------------------------------------------------------
// Registration command
// ---------------------------------------------------------------------------

export class Register extends Command.Service<Register>()(
  'presentation/views/pages/auth/Register',
  {
    args: RegisterDto.Input,
    success: RegisterFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient
      return (payload) =>
        api.auth.register({ payload }).pipe(
          Effect.match({
            onSuccess: ({ message }) =>
              RegisterFormMessage.SucceededRegister({ message }),
            onFailure: ({ message }) =>
              RegisterFormMessage.FailedRegister({ message }),
          })
        )
    })
  )
}

const validateRegister = (form: typeof RegisterValidation.State.Type) =>
  RegisterValidation.validate(form, {})

// ---------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------

const RegisterFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/RegisterForm',

  model: Schema.Struct({
    form: RegisterValidation.State,
    submitting: Schema.Boolean,
  }),

  message: RegisterFormMessage,
  events: RegisterFormEvents,
}).make({
  init: ($) =>
    $.set({
      form: RegisterValidation.init({
        username: '',
        email: '',
        password: Redacted.make(''),
        confirm: Redacted.make(''),
        challenge: Redacted.make(''),
      }),
      submitting: false,
    }).run(RenderTurnstile.make({ action: 'register' })),

  update: {
    UpdatedField: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => RegisterValidation.change(form, name, value),
          }),

    UpdatedSecret: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => RegisterValidation.change(form, name, value),
          }),

    SubmittedForm: ($) => {
      const form = RegisterValidation.submit($.model.form)
      return Option.match(validateRegister(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: (values) =>
          $.model.submitting
            ? $.model
            : $.set({ form, submitting: true }).run(Register.make(values)),
      })
    },

    SucceededRegister: ($, { message }) =>
      $.evolve({ submitting: false })
        .emit(RegisterFormEvents.RegistedIn())
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'register-success',
            type: 'success',
            title: message,
            description:
              'Please check your email and click the verification link to activate your account.',
          },
        }),

    FailedRegister: ($, { message }) =>
      $.evolve({
        submitting: false,
        form: (form) =>
          RegisterValidation.change(form, 'challenge', Redacted.make('')),
      })

        .run(RenderTurnstile.make({ action: 'register' }))
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: {
            id: 'register-failed',
            type: 'error',
            title: message,
          },
        }),

    SucceededTurnstile: ($, { token }) =>
      $.evolve({
        form: (form) =>
          RegisterValidation.change(form, 'challenge', Redacted.make(token)),
      }),

    FailedTurnstile: ($) => $.model,
  },

  view: (h, model) => {
    const { fields } = validateRegister(model.form)

    return h.form
      .attr('novalidate', '')
      .on('submit', RegisterFormMessage.SubmittedForm())
      .children(
        Fieldset(h, {
          props: {
            disabled: model.submitting,
          },

          view: (fieldset) =>
            FieldSet(h, fieldset).children(
              FieldLegend(h, fieldset).children('Create an account'),

              FieldDescription(h, fieldset).children(
                'Enter your details to create your account.'
              ),

              FieldGroup(h).children(
                Field(h, {
                  key: 'username',
                  props: {
                    invalid: fields.username._tag === 'Invalid',
                  },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children('Username'),

                      field.control(
                        Input(h, {
                          props: {
                            value: fields.username.value,
                          },
                          onUpdate: (e) =>
                            RegisterFormMessage.UpdatedField({
                              name: 'username',
                              value: e.value,
                            }),
                        })
                          .attr('type', 'text')
                          .attr('placeholder', 'Enter your username')
                          .attr('autocomplete', 'username')
                      ),

                      fields.username._tag === 'Invalid' &&
                        FieldError(h, field, {
                          errors: fields.username.errors,
                        })
                    ),
                }),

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
                            RegisterFormMessage.UpdatedField({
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

                Field(h, {
                  key: 'password',
                  props: {
                    invalid: fields.password._tag === 'Invalid',
                  },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children('Password'),

                      field.control(
                        Input(h, {
                          props: {
                            value: Redacted.value(fields.password.value),
                          },
                          onUpdate: (e) =>
                            RegisterFormMessage.UpdatedSecret({
                              name: 'password',
                              value: Redacted.make(e.value),
                            }),
                        })
                          .attr('type', 'password')
                          .attr('placeholder', 'Enter your password')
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
                      FieldLabel(h, field).children('Confirm password'),

                      field.control(
                        Input(h, {
                          props: {
                            value: Redacted.value(fields.confirm.value),
                          },
                          onUpdate: (e) =>
                            RegisterFormMessage.UpdatedSecret({
                              name: 'confirm',
                              value: Redacted.make(e.value),
                            }),
                        })
                          .attr('type', 'password')
                          .attr('placeholder', 'Re-enter your password')
                          .attr('autocomplete', 'new-password')
                      ),

                      fields.confirm._tag === 'Invalid' &&
                        FieldError(h, field, {
                          errors: fields.confirm.errors,
                        })
                    ),
                }),

                h.div.ref(TurnstileContainerRef),

                Field(h, {
                  key: 'submit',
                  view: (field) =>
                    FieldRoot(h, field).children(
                      Button(h, {
                        props: {
                          type: 'submit',
                          disabled: fields.challenge.empty,
                        },
                      }).children(
                        model.submitting
                          ? 'Creating account…'
                          : 'Create account'
                      )
                    ),
                })
              ),

              FieldDescription(h, fieldset).children(
                'Already have an account? ',
                h.a
                  .attr('href', AppRoute.Login.href())
                  .attr('tabIndex', '-1')
                  .children('Login here')
              )
            ),
        })
      )
  },
})

// ---------------------------------------------------------------------------
// Form with dependencies
// ---------------------------------------------------------------------------

export const RegisterForm = Component.provide(RegisterFormNoDeps, [
  Register.layer,
  RenderTurnstile.layer,
])
