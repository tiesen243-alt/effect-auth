# effect-auth

A type-safe authentication service built with TypeScript, Effect, and Cloudflare Workers.

effect-auth provides account registration and login, session-based authentication, email verification, password recovery, OAuth support, and two-factor authentication. It uses Drizzle ORM with Cloudflare D1 and exposes an OpenAPI-compatible API with generated Scalar documentation.

## Features

- Account registration and login
- Session and refresh token handling
- Email verification and password recovery
- OAuth authentication
- Recovery codes
- Two-factor authentication (2FA)
- Password and authentication middleware
- OpenAPI schema and interactive API documentation
- Hexagonal architecture with domain, application, infrastructure, and presentation layers

## Tech stack

- [Bun](https://bun.com/) — package manager and JavaScript runtime
- [Effect](https://effect.website/) — typed application logic and dependency injection
- [Effect HTTP API](https://effect.website/docs/ai/http-api/) — routing and OpenAPI generation
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) — serverless runtime
- [Cloudflare D1](https://developers.cloudflare.com/d1/) — SQLite database
- [Drizzle ORM](https://orm.drizzle.team/) — database schema and migrations
- [TypeScript](https://www.typescriptlang.org/) — type-safe implementation
- [Vite](https://vite.dev/) — local build tooling

## Project structure

```text
src/
├── application/       # Use cases, ports, and DTOs
├── domain/            # Entities, types, and authentication errors
├── infrastructure/    # D1 persistence and external services
├── presentation/      # HTTP API, handlers, and middleware
├── shared/            # Shared utilities and configuration
└── index.ts           # Worker entry point and dependency composition
```

## Prerequisites

- Bun 1.4.5 or later
- A Cloudflare account
- Cloudflare Workers and D1 access
- Wrangler CLI available through the project dependencies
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

Configure the variables below:

| Variable | Description |
| --- | --- |
| `APP_NAME` | Application name used in API documentation and metadata |
| `PRIVATE_KEY_PEM` | Private key used by the authentication and cryptographic services |
| `PUBLIC_KEY_PEM` | Matching public key used by the authentication and cryptographic services |
| `CORS_ORIGIN` | Comma-separated list of allowed origins for CORS requests |

### Generate an Ed25519 key pair

Private and public keys can be generated with OpenSSL:

```bash
openssl genpkey \
  -algorithm ED25519 \
  -out jwt-ed25519-private.pem

openssl pkey \
  -in jwt-ed25519-private.pem \
  -pubout \
  -out jwt-ed25519-public.pem
```

Set `PRIVATE_KEY_PEM` to the contents of `jwt-ed25519-private.pem` and `PUBLIC_KEY_PEM` to the contents of `jwt-ed25519-public.pem`.

> Keep private keys and signing credentials out of source control. Use Cloudflare environment variables or secrets for deployed workers.

The Cloudflare D1 database configuration is defined in `cloudflare.config.ts`.

## Database setup

Generate Drizzle configuration and migrations:

```bash
bun run db:generate
```

Apply migrations to the configured D1 database:

```bash
bun run db:migrate
```

## Development

Start a local Cloudflare Worker development server:

```bash
bun run dev
```

Prepare generated Wrangler configuration:

```bash
bun run prepare
```

## API documentation

The worker exposes interactive API documentation at:

```text
/docs
```

The OpenAPI document is available at:

```text
/openapi.json
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Cloudflare Worker development server |
| `bun run build` | Create a Cloudflare deployment build |
| `bun run deploy` | Deploy the worker with Wrangler |
| `bun run db:generate` | Generate Drizzle configuration/migrations |
| `bun run db:migrate` | Apply migrations to the configured D1 database |
| `bun run typecheck` | Run TypeScript and Cloudflare Worker type checks |
| `bun run prepare` | Generate the Wrangler configuration |

## Quality checks

Run the project type check:

```bash
bun run typecheck
```

Format the source files:

```bash
bunx oxfmt
```

Lint the source files:

```bash
bunx oxlint
```

## Deployment

Build and deploy to Cloudflare Workers:

```bash
bun run build
bun run deploy
```

Configure `cloudflare.config.ts`, D1 bindings, environment variables, and secrets before deploying.

## License

MIT. See [LICENSE](LICENSE).
