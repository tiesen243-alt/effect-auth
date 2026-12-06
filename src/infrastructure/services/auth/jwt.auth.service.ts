import { env } from 'cloudflare:workers'
import * as Signature from 'effect/crypto/Signature'
import * as DateTime from 'effect/DateTime'
import * as Effect from 'effect/Effect'
import * as HttpServerRequest from 'effect/http/HttpServerRequest'
import * as Jwk from 'effect/jose/Jwk'
import * as Jwt from 'effect/jose/Jwt'
import * as Layer from 'effect/Layer'
import * as Redacted from 'effect/Redacted'
import * as Schema from 'effect/Schema'

import type { SessionId } from '@/domain/entities/session.entity'

import { SessionRepository } from '@/application/ports/repositories/session.repository'
import { AuthService } from '@/application/ports/services/auth.service'
import { Session } from '@/domain/entities/session.entity'
import { Unauthorized } from '@/domain/errors/auth.error'
import { AccessTokenClaims } from '@/domain/types'
import {
  constantTimeEqual,
  generateSecureString,
  hashSecret,
} from '@/shared/crypto'

export const JwtAuthService = Layer.effect(
  AuthService,
  Effect.gen(function* () {
    const sessionRepository = yield* SessionRepository

    const signature = yield* Signature.Signature

    const privateKey = yield* Jwk.importPkcs8(
      Redacted.make(env.PRIVATE_KEY_PEM),
      'EdDSA'
    ).pipe(Effect.orDie)

    const publicKey = yield* Jwk.importSpki(env.PUBLIC_KEY_PEM, 'EdDSA').pipe(
      Effect.orDie
    )

    return AuthService.of({
      createAccessToken: Effect.fn(function* ({ userId, userRole }) {
        const now = Math.floor(Date.now() / 1000)

        return yield* Jwt.sign(
          AccessTokenClaims,
          {
            sub: userId,
            role: userRole,
            iss: env.VITE_APP_NAME,
            iat: now,
            exp: now + 15 * 60,
          },
          privateKey,
          { typ: 'JWT' }
        ).pipe(
          Effect.provideService(Signature.Signature, signature),
          Effect.map(Redacted.value),
          Effect.mapError(() => new Unauthorized())
        )
      }),

      verifyAccessToken: Effect.fn(function* (token) {
        if (token.length > 8192) return yield* Effect.fail(new Unauthorized())
        const { claims } = yield* Jwt.verify(
          AccessTokenClaims,
          token,
          publicKey,
          { typ: 'JWT' }
        ).pipe(
          Effect.provideService(Signature.Signature, signature),
          Effect.mapError(() => new Unauthorized())
        )

        const now = Math.floor(Date.now() / 1000)

        if (
          claims.iss !== env.VITE_APP_NAME ||
          claims.exp <= now ||
          claims.iat > now
        )
          return yield* Effect.fail(new Unauthorized())

        return { userId: claims.sub, userRole: claims.role }
      }),

      createRefreshToken: Effect.fn(function* (userId) {
        const id = yield* generateSecureString as Effect.Effect<SessionId>
        const secret = yield* generateSecureString
        const hashedSecret = yield* hashSecret(secret)

        const refreshToken = `${id}.${secret}`
        const now = yield* DateTime.now
        const expiresAt = DateTime.add(now, { days: 7 }).pipe(DateTime.toDate)

        const headers = yield* HttpServerRequest.schemaHeaders(
          Schema.Struct({
            'cf-connecting-ip': Schema.optional(Schema.String),
            'user-agent': Schema.optional(Schema.String),
          })
        ).pipe(Effect.orDie)

        const session = yield* Session.create({
          id,
          userId,
          token: hashedSecret,
          expiresAt,
          ipAddress: headers['cf-connecting-ip'] ?? null,
          userAgent: headers['user-agent'] ?? null,
        })
        yield* sessionRepository.save(session)

        return { refreshToken, expiresAt }
      }),

      verifyRefreshToken: Effect.fn(function* (token) {
        const [id, secret] = token.split('.') as [SessionId, string]
        if (!id || !secret) return yield* Effect.fail(new Unauthorized())

        const result = yield* sessionRepository.findWithUser(id)
        if (!result) return yield* Effect.fail(new Unauthorized())
        let { session, user } = result

        const hashedSecret = yield* hashSecret(secret)
        const isValid = constantTimeEqual(hashedSecret, session.token)

        const now = yield* DateTime.now
        const expiresTime = DateTime.makeUnsafe(session.expiresAt)
        const isExpired = DateTime.isGreaterThanOrEqualTo(now, expiresTime)

        const headers = yield* HttpServerRequest.schemaHeaders(
          Schema.Struct({
            'cf-connecting-ip': Schema.optional(Schema.String),
            'user-agent': Schema.optional(Schema.String),
          })
        ).pipe(Effect.orDie)

        const ipAddress = headers['cf-connecting-ip'] ?? null
        const userAgent = headers['user-agent'] ?? null

        const isSameIp = ipAddress === session.ipAddress
        const isSameUserAgent = userAgent === session.userAgent

        if (!isValid || isExpired || !isSameIp || !isSameUserAgent) {
          yield* sessionRepository.delete(session)
          return yield* Effect.fail(new Unauthorized())
        }

        const renewThreshold = DateTime.subtract(expiresTime, { days: 1 })
        if (DateTime.isGreaterThanOrEqualTo(now, renewThreshold)) {
          const extendedExpriesAt = DateTime.add(now, { days: 7 }).pipe(
            DateTime.toDate
          )
          session = session.update({ expiresAt: extendedExpriesAt })
          yield* sessionRepository.save(session)
        }

        return { id, user, expiresAt: session.expiresAt }
      }),
    })
  })
)
