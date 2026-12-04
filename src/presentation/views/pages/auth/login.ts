import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { LoginDto } from '@/application/dtos/auth/login.dto'
import { SessionWithUser } from '@/domain/types'
import { ApiClient } from '@/presentation/api/index.client'
import { Button } from '@/presentation/views/components/ui/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { Input } from '@/presentation/views/components/ui/input'
import { AppRoute } from '@/presentation/views/routes'

// ---------------------------------------------------------------------------
// The service the form calls
// ---------------------------------------------------------------------------

class LoginRejected extends Schema.TaggedError<LoginRejected>()(
  'presentation/views/pages/auth/LoginRejected',
  {
    field: Schema.Literals(['email', 'password']),
    message: Schema.String,
  }
) {}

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
  },
  { mode: 'onBlur', errors: 'all' }
)

// ---------------------------------------------------------------------------
// The credentials check and the submit
// ---------------------------------------------------------------------------

const TextFieldName = Schema.Literals(['email'])
const SecretFieldName = Schema.Literals(['password'])

const LoginFormMessage = UiSchema.TaggedEnum({
  UpdatedField: { name: TextFieldName, value: Schema.String },
  UpdatedSecret: {
    name: SecretFieldName,
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededLogin: {
    session: SessionWithUser.fields.user,
  },
  FailedLogin: {
    field: LoginRejected.fields.field,
    message: Schema.String,
  },
})

export const LoginFormEvents = UiSchema.TaggedEnum({
  LoggedIn: { session: SessionWithUser.fields.user },
})

export class Login extends Command.Service<Login>()(
  'presentation/views/pages/auth/Login',
  {
    args: {
      email: Schema.String,
      password: Schema.Redacted(Schema.String),
    },
    success: LoginFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return (payload) =>
        apiClient.auth.login({ payload }).pipe(
          Effect.flatMap(() => apiClient.auth.whoami()),
          Effect.match({
            onSuccess: ({ data }) =>
              LoginFormMessage.SucceededLogin({ session: data }),
            onFailure: ({ message }) =>
              LoginFormMessage.FailedLogin({ field: 'password', message }),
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

  queries: {},
}).make({
  init: () => ({
    form: LoginValidation.init({ email: '', password: Redacted.make('') }),
    submitting: false,
  }),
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
        onSome: (credentials) =>
          $.model.submitting
            ? $.model
            : $.set({ form, submitting: true }).run(Login.make(credentials)),
      })
    },

    SucceededLogin: ($, { session }) =>
      $.evolve({ submitting: false }).emit(
        LoginFormEvents.LoggedIn({ session })
      ),

    FailedLogin: ($, { message }) => ({
      submitting: false,
      form: LoginValidation.reject($.model.form, { password: [message] }),
    }),
  },

  view: (h, model) => {
    const { fields } = validateLogin(model.form)

    const emailField = () => {
      const field = fields.email
      const { value } = field

      return Field(h).children(
        FieldLabel(h).id('email').children('Email'),

        Input(h, {
          props: { value, disabled: model.submitting },
          onUpdate: (e) =>
            LoginFormMessage.UpdatedField({ name: 'email', value: e.value }),
        }).attrs({
          type: 'email',
          placeholder: 'yuurei@example.com',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),
        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    const passwordField = () => {
      const field = fields.password
      const value = Redacted.value(field.value)

      return Field(h).children(
        FieldContent(h, { className: 'flex-row justify-between' }).children(
          FieldLabel(h).id('password').children('Password'),
          FieldDescription(h).children(
            'Forgot your password? ',
            h.a
              .attr('href', AppRoute.ForgotPassword.href())
              .attr('tabIndex', '-1')
              .children('Reset here')
          )
        ),
        Input(h, {
          props: { value, disabled: model.submitting },
          onUpdate: (e) =>
            LoginFormMessage.UpdatedSecret({
              name: 'password',
              value: Redacted.make(e.value),
            }),
        }).attrs({
          type: 'password',
          placeholder: '********',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),
        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    return h.form
      .attr('novalidate', '')
      .on('submit', LoginFormMessage.SubmittedForm())
      .children(
        FieldSet(h).children(
          FieldLegend(h).children('Login'),
          FieldDescription(h).children(
            'Fill in your credentials to access your account!'
          ),

          FieldGroup(h).children(
            emailField(),
            passwordField(),
            Button(h, {
              props: { type: 'submit', disabled: model.submitting },
            }).children(model.submitting ? 'Logging in…' : 'Login')
          ),

          FieldDescription(h).children(
            'Dont have an account? ',
            h.a
              .attr('href', AppRoute.Register.href())
              .attr('tabIndex', '-1')
              .children('Register here')
          )
        )
      )
  },
})

export const LoginForm = LoginFormNoDeps.pipe(Component.provide(Login.layer))
