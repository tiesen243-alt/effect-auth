// oxlint-disable typescript/no-unsafe-member-access typescript/no-explicit-any typescript/no-unsafe-argument typescript/no-unnecessary-condition max-nested-callbacks

import type { AnySQLiteTable, SQLiteText } from 'drizzle-orm/sqlite-core'

import * as orm from 'drizzle-orm'
import * as Effect from 'effect/Effect'

import type { IBaseRepository } from '@/application/ports/repositories/base.repository'

import { Drizzle } from '@/infrastructure/persistence/drizzle/drizzle.client'

export interface DrizzleMapper<TEntity, TInput> {
  toEntity: (row: TInput) => TEntity
  toRow: (entity: TEntity) => TInput
}

export const makeDrizzleRepository = Effect.fn(function* <
  TEntity,
  TInput = Record<string, unknown>,
>(
  table: AnySQLiteTable,
  primaryKey:
    | SQLiteText<orm.ColumnBaseConfig<'string'>>
    | SQLiteText<orm.ColumnBaseConfig<'string'>>[],
  mapper: DrizzleMapper<TEntity, TInput>
) {
  const db = yield* Drizzle

  return {
    findMany: Effect.fn(function* (options = {}) {
      const query = db.select().from(table).$dynamic()

      const whereSql = yield* buildCriteria(table, options.where)
      if (whereSql) query.where(whereSql)

      const orderBySql = yield* buildOrderBy(table, options.orderBy)
      if (orderBySql.length > 0) query.orderBy(...orderBySql)

      if (options.limit) query.limit(options.limit)
      if (options.offset) query.offset(options.offset)

      return yield* query.pipe(
        Effect.map((rows) => rows.map((row) => mapper.toEntity(row as TInput))),
        Effect.orDie
      )
    }),

    count: Effect.fn(function* (where) {
      const whereSql = yield* buildCriteria(table, where)
      return yield* db.$count(table, whereSql).pipe(Effect.orDie)
    }),

    save: Effect.fn(function* (entity) {
      if (Array.isArray(entity)) {
        if (entity.length === 0) return

        return yield* db
          .insert(table)
          .values(entity.map(mapper.toRow))
          .onConflictDoNothing({ target: primaryKey })
          .pipe(Effect.asVoid, Effect.orDie)
      }

      const row = mapper.toRow(entity) as Record<string, unknown>

      return yield* db
        .insert(table)
        .values(row)
        .onConflictDoUpdate({ target: primaryKey, set: row })
        .pipe(Effect.asVoid, Effect.orDie)
    }),

    delete: Effect.fn(function* (entity: TEntity | TEntity[]) {
      const items = Array.isArray(entity) ? entity : [entity]
      if (items.length === 0) return

      const pks = Array.isArray(primaryKey) ? primaryKey : [primaryKey]
      const rows = items.map(mapper.toRow)

      const conditions = rows.map((row) =>
        orm.and(
          ...pks.map((pk) => {
            const val =
              row[toCamel(pk.name) as keyof typeof row] ??
              row[pk.name as keyof typeof row]
            return orm.eq(pk, val)
          })
        )
      )
      const whereSql =
        conditions.length === 1 ? conditions[0] : orm.or(...conditions)
      if (!whereSql) return

      return yield* db
        .delete(table)
        .where(whereSql)
        .pipe(Effect.asVoid, Effect.orDie)
    }),
  }
})

const toCamel = (str: string): string =>
  str.replaceAll(/_(?<key>[a-z])/gu, (_, letter: string) =>
    letter.toUpperCase()
  )

const buildCriteria = <TEntity>(
  table: AnySQLiteTable,
  criteria: IBaseRepository.Criteria<TEntity> = {}
): Effect.Effect<orm.SQL | undefined> =>
  Effect.gen(function* () {
    if (!criteria) return

    const conditions: (orm.SQL | undefined)[] = []

    yield* Effect.forEach(
      Object.entries(criteria),
      // oxlint-disable-next-line complexity
      Effect.fn(function* ([key, value]) {
        if (value === undefined) return

        if (key === 'AND') {
          const andList = Array.isArray(value) ? value : [value]
          const andConditions = yield* Effect.forEach(
            andList,
            (c) => buildCriteria(table, c),
            { concurrency: 'unbounded' }
          ).pipe(
            Effect.flatMap((items) =>
              Effect.succeed(items.filter((c): c is orm.SQL => c !== undefined))
            )
          )

          if (andConditions.length > 0)
            conditions.push(orm.and(...andConditions))
          return
        }

        if (key === 'OR') {
          let orList: unknown[]
          if (Array.isArray(value)) orList = value
          else if (typeof value === 'object' && value !== null)
            orList = Object.entries(value).map(([k, v]) => ({ [k]: v }))
          else orList = [value]

          const orConditions = yield* Effect.forEach(
            orList,
            (c) => buildCriteria(table, c as IBaseRepository.Criteria<TEntity>),
            { concurrency: 'unbounded' }
          ).pipe(
            Effect.flatMap((items) =>
              Effect.succeed(items.filter((c): c is orm.SQL => c !== undefined))
            )
          )

          if (orConditions.length > 0) conditions.push(orm.or(...orConditions))

          return
        }

        if (key === 'NOT') {
          const notList = Array.isArray(value) ? value : [value]
          const notConditions = yield* Effect.forEach(
            notList,
            (c) => buildCriteria(table, c),
            { concurrency: 'unbounded' }
          ).pipe(
            Effect.flatMap((items) =>
              Effect.succeed(items.filter((c): c is orm.SQL => c !== undefined))
            )
          )

          if (notConditions.length > 0)
            conditions.push(orm.not(orm.and(...notConditions)))

          return
        }

        const column = (table as Record<string, any>)[key]
        if (!column) return

        if (
          typeof value !== 'object' ||
          value === null ||
          value instanceof Date
        )
          return conditions.push(orm.eq(column, value))

        const opObj = value as IBaseRepository.Operator<unknown>

        if ('eq' in opObj) conditions.push(orm.eq(column, opObj.eq))
        if ('in' in opObj && opObj.in)
          conditions.push(orm.inArray(column, opObj.in))
        if ('isNull' in opObj) {
          conditions.push(
            opObj.isNull ? orm.isNull(column) : orm.isNotNull(column)
          )
        }

        if ('gt' in opObj) conditions.push(orm.gt(column, opObj.gt))
        if ('gte' in opObj) conditions.push(orm.gte(column, opObj.gte))

        if ('lt' in opObj) conditions.push(orm.lt(column, opObj.lt))
        if ('lte' in opObj) conditions.push(orm.lte(column, opObj.lte))

        if ('between' in opObj && Array.isArray(opObj.between)) {
          const [from, to] = opObj.between as unknown as [unknown, unknown]
          conditions.push(orm.between(column, from, to))
        }

        if ('like' in opObj && typeof opObj.like === 'string') {
          conditions.push(
            opObj.mode === 'insensitive'
              ? orm.ilike(column, opObj.like)
              : orm.like(column, opObj.like)
          )
        }
      }),
      { concurrency: 'unbounded', discard: true }
    )

    return conditions.length > 0 ? orm.and(...conditions) : undefined
  })

const buildOrderBy = Effect.fn(function* <TEntity>(
  table: AnySQLiteTable,
  orderBy: IBaseRepository.OrderBy<TEntity> = {}
) {
  if (!orderBy) return []

  return yield* Effect.forEach(
    Object.entries(orderBy),
    ([key, direction]) =>
      Effect.sync(() => {
        const column = (table as Record<string, any>)[key]
        if (!column) return

        if (direction === 'asc') return orm.asc(column)
        else if (direction === 'desc') return orm.desc(column)
      }),
    { concurrency: 'unbounded' }
  ).pipe(
    Effect.map((items) => items.filter((x): x is orm.SQL => x !== undefined))
  )
})
