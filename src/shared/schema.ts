// oxlint-disable typescript/no-unnecessary-type-parameters

import * as DateTime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import * as Schema from 'effect/Schema'

export const Cuid2 = Schema.String.check(
  Schema.isPattern(/^[a-z][0-9a-z]{23}$/u, {
    message: 'Expected a valid 24-character CUID2',
  })
).pipe(Schema.brand('Cuid2'))
export type Cuid2 = typeof Cuid2.Type

export const Email = Schema.String.check(
  Schema.isMinLength(5, { message: 'Must be at least 5 characters' }),
  Schema.isMaxLength(320, { message: 'Must be at most 320 characters' }),
  Schema.isPattern(
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/u,
    { message: 'Invalid email address' }
  )
)
export type Email = typeof Email.Type

export const Password = Schema.String.check(
  Schema.isMinLength(12, { message: 'Must be at least 12 characters' }),
  Schema.isMaxLength(128, { message: 'Must be at most 128 characters' }),
  Schema.isPattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/u, {
    message: 'Must contain uppercase, lowercase, number, and special character',
  })
)
export type Password = typeof Password

export const ApiResponse =
  <Self>() =>
  <
    Tag extends string,
    Data extends Schema.Constraint = Schema.withConstructorDefault<Schema.Null>,
  >(
    tag: Tag,
    {
      status = 200,
      message = 'OK',
      data = Schema.Null.pipe(
        Schema.withConstructorDefault(Effect.succeed(null))
      ) as unknown as Data,
    }: { status?: number; message?: string; data?: Data }
  ) =>
    Schema.TaggedClass<Self>()(
      tag,
      {
        status: Schema.Number.pipe(
          Schema.withConstructorDefault(Effect.succeed(status))
        ),
        message: Schema.String.pipe(
          Schema.withConstructorDefault(Effect.succeed(message))
        ),
        data,
        timestamp: Schema.DateTimeUtc.pipe(
          Schema.withConstructorDefault(DateTime.now)
        ),
      },
      { httpApiStatus: status }
    )

export namespace Pagination {
  export const Input = Schema.Struct({
    page: Schema.Number.check(Schema.isGreaterThan(0)).pipe(
      Schema.withConstructorDefault(Effect.succeed(0))
    ),
    limit: Schema.Number.check(Schema.isGreaterThan(0)).pipe(
      Schema.withConstructorDefault(Effect.succeed(10))
    ),
  })
  export type Input = typeof Input.Type

  export const Output = Schema.Struct({
    page: Schema.Number,
    pageSize: Schema.Number,
    total: Schema.Number,
    totalPage: Schema.Number,
  })
  export type Output = typeof Output.Type
}
