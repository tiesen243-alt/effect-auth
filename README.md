# effect-auth

A type-safe authentication service built with TypeScript, Effect, and Cloudflare Workers.

`effect-auth` combines an Effect-based application layer with a D1/Drizzle persistence implementation and a server-rendered TypeScript UI. It provides registration, credential login, email verification, refresh-token sessions, access-token middleware, and reserved API surfaces for OAuth, password recovery, session management, and two-factor authentication.

## Features

- Account registration and credential login
- Ed25519-signed, 15-minute access tokens
- 7-day refresh-token sessions with automatic renewal
- HttpOnly access and refresh token cookies
- Email-verification token generation and verification
- Protected `whoami` endpoint through Effect HTTP middleware
- Cloudflare D1 persistence through Drizzle ORM
- Effect HTTP API with generated OpenAPI and Scalar documentation
- Server-rendered UI built with Effect HTML, Vite, and Tailwind CSS
- Hexagonal architecture with domain, application, infrastructure, and presentation modules

## Implementation status

The core credential flows are implemented in `src/application/use-cases/auth/` and wired by `src/presentation/http/controllers/auth.controller.ts`.

| Area | Status |
| --- | --- |
| Register, login, refresh, verify-email, and whoami | Implemented |
| Logout, resend verification, and other auth routes | API routes exist; remaining handlers use the shared not-implemented use case |
| OAuth | Route definitions exist, but provider implementation is still pending |
| Password recovery | Route definitions exist, but forgot/reset/change handlers are pending |
| Sessions | Route definitions exist, but list/revoke handlers are pending |
| Two-factor authentication | Route definitions exist, but generation/verification and recovery-code handlers are pending |

## Tech stack

- [Bun](https://bun.com/) 1.4.5+ — package manager and JavaScript runtime
- [Effect](https://effect.website/) 4 — application logic, dependency injection, HTTP, crypto, and UI
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) — serverless runtime
- [Cloudflare D1](https://developers.cloudflare.com/d1/) — SQLite database
- [Drizzle ORM](https://orm.drizzle.team/) — database schema, repositories, and migrations
- [Vite Plus](https://viteplus.dev/) — development, build, formatting, and lint tooling
- [Tailwind CSS](https://tailwindcss.com/) 4 — presentation styling
- [TypeScript](https://www.typescriptlang.org/) — strict, type-safe implementation

## Project structure

```text
src/
├── application/
│   ├── dtos/             # Effect Schema request and response DTOs
│   ├── ports/            # Repository and service interfaces
│   └── use-cases/        # Credential, refresh, verification, and placeholder use cases
├── domain/
│   ├── entities/         # User, account, session, verification, and 2FA entities
│   ├── errors/           # Typed authentication errors
│   └── types.ts          # Shared claims and domain types
├── infrastructure/
│   ├── persistence/
│   │   └── drizzle/      # D1 client, schema, migrations, mappers, and repositories
│   └── services/         # Ed25519 auth and password services
├── presentation/
│   ├── api/              # Effect HTTP API groups and endpoint definitions
│   ├── http/             # Controllers and authentication middleware
│   └── views/            # Server-rendered routes, pages, components, and CSS
├── shared/               # Constants, crypto helpers, schemas, and utilities
└── index.ts              # Worker entry point and dependency composition

public/                   # Static assets
cloudflare.config.ts      # Cloudflare worker, D1 binding, and secret configuration
vite.config.mts           # Vite, Cloudflare, Tailwind, format, and lint configuration
```

## How it fits together

The Cloudflare entry point in `src/index.ts` composes the presentation, application, and infrastructure Effect layers. HTTP API endpoints are defined under `src/presentation/api/`, implemented by controllers in `src/presentation/http/controllers/`, and executed through application use cases.

Use cases depend on Effect services and repository ports rather than concrete storage implementations. `src/infrastructure/infrastructure.module.ts` provides the Drizzle repositories, Ed25519 token service, and scrypt password service. Login verifies credentials and creates access/refresh tokens; refresh tokens are hashed and stored as sessions in D1.

## Prerequisites

- Bun 1.4.5 or later
- A Cloudflare account with Workers and D1 access
- Project dependencies: install them with Bun
- OpenSSL, for generating Ed25519 key pairs

## Installation

```bash
bun install
```

## Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Configure these values:

| Variable | Description |
| --- | --- |
| `APP_NAME` | Issuer name used in access-token claims and API metadata |
| `PRIVATE_KEY_PEM` | Ed25519 PKCS8 private key used to sign access tokens |
| `PUBLIC_KEY_PEM` | Matching Ed25519 public key used to verify access tokens |
| `CORS_ORIGIN` | Comma-separated list of allowed browser origins |

Cloudflare bindings and secrets are declared in `cloudflare.config.ts`. The local example sets `APP_NAME=yuurei`, `CORS_ORIGIN=http://localhost:5173`, and placeholder key values.

### Generate an Ed25519 key pair

```bash
openssl genpkey \
  -algorithm ED25519 \
  -out jwt-ed25519-private.pem

openssl pkey \
  -in jwt-ed25519-private.pem \
  -pubout \
  -out jwt-ed25519-public.pem
```

Set `PRIVATE_KEY_PEM` and `PUBLIC_KEY_PEM` to the contents of those PEM files.

> Keep private keys and signing credentials out of source control. Configure deployed Worker secrets through Cloudflare instead.

## Database setup

Generate the Drizzle migration files:

```bash
bun run db:generate
```

Apply migrations to the D1 database configured by `cloudflare.config.ts`:

```bash
bun run db:migrate
```

The database schema is defined in `src/infrastructure/persistence/drizzle/drizzle.schema.ts` and includes users, accounts, sessions, two-factor records, recovery codes, and verifications.

## Development

Prepare generated Cloudflare configuration, then start the local Worker:

```bash
bun run prepare
bun run dev
```

The Vite development server is configured on port `3000`.

## API documentation

When the Worker is running, the API is available under:

```text
/api/auth
```

Interactive Scalar documentation:

```text
/docs
```

OpenAPI JSON:

```text
/openapi.json
```

Implemented credential endpoints include:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Verify credentials and set access/refresh cookies |
| `POST` | `/api/auth/register` | Create a user and credential account |
| `POST` | `/api/auth/refresh` | Rotate a refresh session and issue a new access token |
| `POST` | `/api/auth/verify-email` | Verify an email with a verification token |
| `GET` | `/api/auth/whoami` | Return the authenticated user identity |

The API also declares OAuth, password, session, and two-factor route groups; those endpoints are still pending implementation.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Cloudflare Worker development server |
| `bun run build` | Create a Cloudflare deployment build |
| `bun run deploy` | Deploy the Worker with Wrangler |
| `bun run db:generate` | Generate Drizzle migrations from the TypeScript schema |
| `bun run db:migrate` | Apply migrations to the configured D1 database |
| `bun run typecheck` | Generate Worker types and run the Bun/TypeScript check |
| `bun run prepare` | Generate the Vite Plus/Cloudflare configuration |

## Quality checks

```bash
bun run typecheck
bunx oxfmt
bunx oxlint
```

Source formatting and lint configuration live in `oxfmt.config.ts` and `oxlint.config.ts`. The repository currently contains unit tests for shared CUID behavior, such as `src/shared/cuid.test.ts`, but no dedicated test script is defined in `package.json`.

## Deployment

```bash
bun run build
bun run deploy
```

Before deployment, confirm `cloudflare.config.ts` contains the intended Worker name and D1 binding, then configure all required Cloudflare secrets.

## License

MIT. See [LICENSE](LICENSE).
