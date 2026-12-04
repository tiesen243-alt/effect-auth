import * as Effect from 'effect/Effect'
import * as Equal from 'effect/Equal'
import * as Option from 'effect/Option'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'
import * as Command from 'effect/ui/Command'
import * as Component from 'effect/ui/Component'
import * as Html from 'effect/ui/html/Html'
import * as UiSchema from 'effect/ui/UiSchema'
import * as Validation from 'effect/ui/Validation'

import { RegisterDto } from '@/application/dtos/auth/register.dto'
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
import { AppRoute } from '@/presentation/views/routes'

// ---------------------------------------------------------------------------
// The service the form calls
// ---------------------------------------------------------------------------

class RegisterRejected extends Schema.TaggedError<RegisterRejected>()(
  'presentation/views/pages/auth/RegisterRejected',
  {
    field: Schema.Literals(['username', 'email', 'password']),
    message: Schema.String,
  }
) {}

// ---------------------------------------------------------------------------
// The rules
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
          'Password must contain at least 12 characters'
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
  },
  { mode: 'onBlur', errors: 'all' }
)

// ---------------------------------------------------------------------------
// The registration and the submit
// ---------------------------------------------------------------------------

const TextFieldName = Schema.Literals(['username', 'email'])
const SecretFieldName = Schema.Literals(['password', 'confirm'])

const RegisterFormMessage = UiSchema.TaggedEnum({
  UpdatedField: { name: TextFieldName, value: Schema.String },
  UpdatedSecret: {
    name: SecretFieldName,
    value: Schema.Redacted(Schema.String),
  },

  SubmittedForm: {},

  SucceededRegister: {},
  FailedRegister: {
    field: RegisterRejected.fields.field,
    message: Schema.String,
  },
})

export class Register extends Command.Service<Register>()(
  'presentation/views/pages/auth/Register',
  {
    args: {
      username: Schema.String,
      email: Schema.String,
      password: Schema.Redacted(Schema.String),
    },
    success: RegisterFormMessage,
  }
) {
  public static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const apiClient = yield* ApiClient

      return (payload) =>
        apiClient.auth.register({ payload }).pipe(
          Effect.match({
            onSuccess: () => RegisterFormMessage.SucceededRegister(),
            onFailure: ({ message }) =>
              RegisterFormMessage.FailedRegister({
                field: 'email',
                message,
              }),
          })
        )
    })
  )
}

const validateRegister = (form: typeof RegisterValidation.State.Type) =>
  RegisterValidation.validate(form, {})

// ---------------------------------------------------------------------------
// The form
// ---------------------------------------------------------------------------

const RegisterFormNoDeps = Html.component({
  name: 'presentation/views/pages/auth/RegisterForm',

  model: Schema.Struct({
    form: RegisterValidation.State,
    submitting: Schema.Boolean,
  }),

  message: RegisterFormMessage,

  queries: {},
}).make({
  init: () => ({
    form: RegisterValidation.init({
      username: '',
      email: '',
      password: Redacted.make(''),
      confirm: Redacted.make(''),
    }),
    submitting: false,
  }),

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
            : $.set({ form, submitting: true }).run(
                Register.make({
                  username: values.username,
                  email: values.email,
                  password: values.password,
                })
              ),
      })
    },

    SucceededRegister: ($) => $.evolve({ submitting: false }),

    FailedRegister: ($, { field, message }) => ({
      submitting: false,
      form: RegisterValidation.reject($.model.form, {
        [field]: [message],
      }),
    }),
  },

  view: (h, model) => {
    const { fields } = validateRegister(model.form)

    // -----------------------------------------------------------------------
    // Username field
    // -----------------------------------------------------------------------

    const usernameField = () => {
      const field = fields.username

      return Field(h).children(
        FieldLabel(h).id('username').children('Username'),

        Input(h, {
          props: {
            value: field.value,
            disabled: model.submitting,
          },
          onUpdate: (e) =>
            RegisterFormMessage.UpdatedField({
              name: 'username',
              value: e.value,
            }),
        }).attrs({
          type: 'text',
          placeholder: 'your-username',
          autocomplete: 'username',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),

        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    // -----------------------------------------------------------------------
    // Email field
    // -----------------------------------------------------------------------

    const emailField = () => {
      const field = fields.email

      return Field(h).children(
        FieldLabel(h).id('email').children('Email'),

        Input(h, {
          props: {
            value: field.value,
            disabled: model.submitting,
          },
          onUpdate: (e) =>
            RegisterFormMessage.UpdatedField({
              name: 'email',
              value: e.value,
            }),
        }).attrs({
          type: 'email',
          placeholder: 'yuurei@example.com',
          autocomplete: 'email',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),

        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    // -----------------------------------------------------------------------
    // Password field
    // -----------------------------------------------------------------------

    const passwordField = () => {
      const field = fields.password
      const value = Redacted.value(field.value)

      return Field(h).children(
        FieldLabel(h).id('password').children('Password'),

        Input(h, {
          props: {
            value,
            disabled: model.submitting,
          },
          onUpdate: (e) =>
            RegisterFormMessage.UpdatedSecret({
              name: 'password',
              value: Redacted.make(e.value),
            }),
        }).attrs({
          type: 'password',
          placeholder: 'At least 12 characters',
          autocomplete: 'new-password',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),

        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    // -----------------------------------------------------------------------
    // Confirm password field
    // -----------------------------------------------------------------------

    const confirmField = () => {
      const field = fields.confirm
      const value = Redacted.value(field.value)

      return Field(h).children(
        FieldLabel(h).id('confirm').children('Confirm password'),

        Input(h, {
          props: {
            value,
            disabled: model.submitting,
          },
          onUpdate: (e) =>
            RegisterFormMessage.UpdatedSecret({
              name: 'confirm',
              value: Redacted.make(e.value),
            }),
        }).attrs({
          type: 'password',
          placeholder: 'Re-enter your password',
          autocomplete: 'new-password',
          'aria-invalid': field._tag === 'Invalid' ? 'true' : undefined,
          'aria-required': field.required ? 'true' : undefined,
        }),

        field._tag === 'Invalid' && FieldError(h, { errors: field.errors })
      )
    }

    // -----------------------------------------------------------------------
    // Form view
    // -----------------------------------------------------------------------

    return h.form
      .attr('novalidate', '')
      .on('submit', RegisterFormMessage.SubmittedForm())
      .children(
        FieldSet(h).children(
          FieldLegend(h).children('Create an account'),

          FieldDescription(h).children(
            'Enter your details to create your account.'
          ),

          FieldGroup(h).children(
            usernameField(),
            emailField(),
            passwordField(),
            confirmField(),

            Button(h, {
              props: {
                type: 'submit',
                disabled: model.submitting,
              },
            }).children(
              model.submitting ? 'Creating account…' : 'Create account'
            )
          ),

          FieldDescription(h).children(
            'Already have an account? ',
            h.a
              .attr('href', AppRoute.Login.href())
              .attr('tabIndex', '-1')
              .children('Login here')
          )
        )
      )
  },
})

// ---------------------------------------------------------------------------
// The form with dependencies
// ---------------------------------------------------------------------------

export const RegisterForm = RegisterFormNoDeps.pipe(
  Component.provide(Register.layer)
)
