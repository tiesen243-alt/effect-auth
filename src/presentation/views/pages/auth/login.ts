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

import { LoginDto } from '@/application/dtos/auth/login.dto'
import { ApiClient } from '@/presentation/api/index.client'
import { Button } from '@/presentation/views/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/presentation/views/components/ui/field'
import { Input } from '@/presentation/views/components/ui/input'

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
  { mode: 'onChange', errors: 'all' }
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

  SucceededLogin: {},
  FailedLogin: {
    field: LoginRejected.fields.field,
    message: Schema.String,
  },
})

const LoginFormEvents = UiSchema.TaggedEnum({
  LogedIn: {},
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

      return (credentials) =>
        Effect.match(apiClient.auth.login({ payload: credentials }), {
          onSuccess: () => LoginFormMessage.SucceededLogin(),
          onFailure: ({ message }) =>
            LoginFormMessage.FailedLogin({ field: 'password', message }),
        })
    })
  )
}

const validateLogin = (form: typeof LoginValidation.State.Type) =>
  LoginValidation.validate(form, {})

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

export const LoginForm = Html.component({
  name: 'presentation/views/pages/auth/LoginForm',

  model: Schema.Struct({
    form: LoginValidation.State,
    submitting: Schema.Boolean,
  }),

  message: LoginFormMessage,
  events: LoginFormEvents,

  queries: {},
})
  .make({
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
      SucceededLogin: ($) =>
        $.evolve({ submitting: false }).emit(LoginFormEvents.LogedIn()),
      FailedLogin: ($, { message }) => ({
        submitting: false,
        form: LoginValidation.reject($.model.form, { password: [message] }),
      }),
    },
    view: (h, model) => {
      const { fields } = validateLogin(model.form)

      const row = (
        name: typeof TextFieldName.Type | typeof SecretFieldName.Type,
        label: string,
        type: string,
        placeholder: string,
        onInput: (value: string) => typeof LoginFormMessage.Type
      ) => {
        const field = fields[name]
        const value = Redacted.isRedacted(field.value)
          ? Redacted.value(field.value)
          : field.value

        return Field(h).children(
          FieldLabel(h).id(name).children(label),
          Input(h, {
            props: { value, disabled: model.submitting },
            onUpdate: (e) => onInput(e.value),
          }).attrs({
            type,
            placeholder,
            'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
            'aria-required': field.required ? 'true' : undefined,
          }),
          field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
        )
      }

      const text = (
        name: typeof TextFieldName.Type,
        label: string,
        type: string,
        placeholder: string
      ) =>
        row(name, label, type, placeholder, (value) =>
          LoginFormMessage.UpdatedField({ name, value })
        )

      const secret = (name: typeof SecretFieldName.Type, label: string) =>
        row(name, label, 'password', '********', (value) =>
          LoginFormMessage.UpdatedSecret({ name, value: Redacted.make(value) })
        )

      return h.main.class(cn('container flex-1 py-4')).children(
        h.form
          .attr('novalidate', '')
          .on('submit', LoginFormMessage.SubmittedForm())
          .children(
            FieldSet(h).children(
              FieldLegend(h).children('Login'),
              FieldDescription(h).children(
                'Fill in your credentials to access your account!'
              ),
              FieldGroup(h).children(
                text('email', 'Email', 'email', 'yuurei@example.com'),
                secret('password', 'Password'),
                Button(h, {
                  props: { type: 'submit', disabled: model.submitting },
                }).children(model.submitting ? 'Logging in…' : 'Login')
              )
            )
          )
      )
    },
  })
  .pipe(Component.provide(Login.layer))
