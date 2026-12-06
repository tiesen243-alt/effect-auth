import * as Effect from 'effect/Effect'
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

import { LoginDto } from '@/application/dtos/auth/login.dto'
import { SessionWithUser } from '@/domain/types'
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
  FieldContent,
} from '@/presentation/views/components/ui/field'
import { Input } from '@/presentation/views/components/ui/input'
import { AppRoute } from '@/presentation/views/routes'
import {
  RenderTurnstile,
  TurnstileContainerRef,
  TurnstileMessageEnum,
} from '@/shared/turnstile'

// ---------------------------------------------------------------------------
// The rules
// ---------------------------------------------------------------------------

const LoginValidation = Validation.make(
  {
    email: {
      required: 'Email is required',
      rules: [
        Validation.Rule.fromSchema(
          LoginDto.Input.fields.email,
          'Please enter a valid email address'
        ),
      ],
    },
    password: {
      value: Schema.Redacted(Schema.String),
      required: 'Password is required',
      rules: [
        Validation.Rule.fromSchema(
          LoginDto.Input.fields.password,
          'Password not strong enough'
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
// The credentials check and the submit
// ---------------------------------------------------------------------------

const TextFieldName = Schema.Literals(['email'])
const SecretFieldName = Schema.Literals(['password', 'challenge'])

const LoginFormMessage = UiSchema.TaggedEnum({
  UpdatedField: { name: TextFieldName, value: Schema.String },
  UpdatedSecret: {
    name: SecretFieldName,
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededLogin: {
    session: SessionWithUser.fields.user,
    message: Schema.String,
  },
  FailedLogin: {
    message: Schema.String,
  },

  ...TurnstileMessageEnum,
})

const LoginFormEvents = UiSchema.TaggedEnum({
  LoggedIn: { session: SessionWithUser.fields.user },
})

// ---------------------------------------------------------------------------
// Login command
// ---------------------------------------------------------------------------

class Login extends Command.Service<Login>()(
  'presentation/views/pages/auth/Login',
  { args: LoginDto.Input, success: LoginFormMessage }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* ApiClient
      return (payload) =>
        api.auth.login({ payload }).pipe(
          Effect.flatMap(() => api.auth.whoami()),
          Effect.match({
            onSuccess: ({ data, message }) =>
              LoginFormMessage.SucceededLogin({ session: data, message }),
            onFailure: ({ message }) =>
              LoginFormMessage.FailedLogin({ message }),
          })
        )
    })
  )
}

const validateLogin = (form: typeof LoginValidation.State.Type) =>
  LoginValidation.validate(form, {})

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

const LoginFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/LoginForm',

  model: Schema.Struct({
    form: LoginValidation.State,
    submitting: Schema.Boolean,
  }),

  message: LoginFormMessage,
  events: LoginFormEvents,
}).make({
  init: ($) =>
    $.set({
      form: LoginValidation.init({
        email: '',
        password: Redacted.make(''),
        challenge: Redacted.make(''),
      }),
      submitting: false,
    }).run(RenderTurnstile.make({ action: 'login' })),

  update: {
    UpdatedField: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => LoginValidation.change(form, name, value),
          }),

    UpdatedSecret: ($, { name, value }) =>
      $.model.submitting
        ? $.model
        : $.evolve({
            form: (form) => LoginValidation.change(form, name, value),
          }),

    SubmittedForm: ($) => {
      const form = LoginValidation.submit($.model.form)

      return Option.match(validateLogin(form).value, {
        onNone: () => $.evolve({ form }),
        onSome: (values) =>
          $.model.submitting
            ? $.model
            : $.set({ form, submitting: true }).run(Login.make(values)),
      })
    },

    SucceededLogin: ($, { session, message }) =>
      $.evolve({ submitting: false })
        .emit(LoginFormEvents.LoggedIn({ session }))
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: { id: 'login-success', type: 'success', title: message },
        }),

    FailedLogin: ($, { message }) =>
      $.evolve({
        submitting: false,
        form: (form) =>
          LoginValidation.change(form, 'challenge', Redacted.make('')),
      })
        .run(RenderTurnstile.make({ action: 'login' }))
        .send(ToastProvider, {
          _tag: 'RequestedAdd',
          toast: { id: 'login-failed', type: 'error', title: message },
        }),

    SucceededTurnstile: ($, { token }) =>
      $.evolve({
        form: (form) =>
          LoginValidation.change(form, 'challenge', Redacted.make(token)),
      }),

    FailedTurnstile: ($) => $.model,
  },

  view: (h, model) => {
    const { fields } = validateLogin(model.form)

    return h.form
      .attr('novalidate', '')
      .on('submit', LoginFormMessage.SubmittedForm())
      .children(
        Fieldset(h, {
          props: { disabled: model.submitting },
          view: (fieldset) =>
            FieldSet(h, fieldset).children(
              FieldLegend(h, fieldset).children('Login'),
              FieldDescription(h, fieldset).children(
                'Fill in your credentials to access your account!'
              ),

              FieldGroup(h).children(
                Field(h, {
                  key: 'email',
                  props: { invalid: fields.email._tag === 'Invalid' },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldLabel(h, field).children('Email'),
                      field.control(
                        Input(h, {
                          props: { value: fields.email.value },
                          onUpdate: (e) =>
                            LoginFormMessage.UpdatedField({
                              name: 'email',
                              value: e.value,
                            }),
                        })
                          .attr('placeholder', 'yuurei@example.com')
                          .attr('type', 'email')
                      ),
                      fields.email._tag === 'Invalid' &&
                        FieldError(h, field, { errors: fields.email.errors })
                    ),
                }),

                Field(h, {
                  key: 'password',
                  props: {
                    invalid: fields.password._tag === 'Invalid',
                    described: true,
                  },
                  view: (field) =>
                    FieldRoot(h, field).children(
                      FieldContent(h, field, {
                        className: 'flex-row justify-between',
                      }).children(
                        FieldLabel(h, field).children('Password'),
                        FieldDescription(h, field).children(
                          'Forgot your password? ',
                          h.a
                            .attr('href', AppRoute.ForgotPassword.href())
                            .attr('tabIndex', '-1')
                            .children('Reset here')
                        )
                      ),
                      field.control(
                        Input(h, {
                          props: {
                            value: Redacted.value(fields.password.value),
                          },
                          onUpdate: (e) =>
                            LoginFormMessage.UpdatedSecret({
                              name: 'password',
                              value: Redacted.make(e.value),
                            }),
                        })
                          .attr('placeholder', 'Enter your password')
                          .attr('type', 'password')
                      ),
                      fields.password._tag === 'Invalid' &&
                        FieldError(h, field, { errors: fields.password.errors })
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
                      }).children(model.submitting ? 'Loggin in' : 'Login')
                    ),
                })
              ),

              FieldDescription(h, fieldset).children(
                "Don't have an account? ",
                h.a
                  .attr('href', AppRoute.Register.href())
                  .attr('tabIndex', '-1')
                  .children('Register here')
              )
            ),
        })
      )
  },
})

export const LoginForm = Component.provide(LoginFormNoDeps, [
  Login.layer,
  RenderTurnstile.layer,
])
