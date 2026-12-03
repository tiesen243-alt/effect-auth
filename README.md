# effect-auth

A type-safe authentication service built with TypeScript, Effect, and Cloudflare Workers. The project provides a modular foundation for building authentication and account-management features, with clear boundaries between domain rules, application workflows, infrastructure, and HTTP presentation.

## Project goals

- Keep authentication rules independent of HTTP and database details.
- Model workflows and dependencies explicitly with Effect.
- Define typed HTTP contracts and generate OpenAPI documentation from them.
- Use Cloudflare Workers and D1 for a lightweight serverless deployment model.
- Make it straightforward to extend the service with new use cases, controllers, and integrations.

## Architecture

The codebase follows a layered, ports-and-adapters style. Each layer has a focused responsibility and communicates through typed interfaces and Effect services.

```text
src/
├── application/
│   ├── dtos/             # Input and output contracts for workflows
│   ├── ports/            # Interfaces for persistence and external services
│   └── use-cases/        # Application workflows
├── domain/
│   ├── entities/         # Core authentication and account concepts
│   ├── errors/           # Domain-level errors
│   └── types.ts          # Shared domain types
├── infrastructure/
│   ├── persistence/     # Database adapters, schema, and migrations
│   └── services/        # Concrete service integrations
├── presentation/
│   ├── api/              # Typed HTTP API groups and endpoint contracts
│   ├── http/             # Controllers and middleware
│   └── views/            # Web UI, routes, and styling
├── shared/               # Reusable utilities and cross-cutting helpers
└── index.ts              # Worker entry point and dependency composition

public/                   # Static assets
cloudflare.config.ts      # Worker, D1 binding, and secret configuration
vite.config.mts           # Local development and build configuration
```

### Adding a feature

A feature typically spans the layers while keeping their responsibilities separate:

1. Define or update domain entities, types, and errors in `src/domain/`.
2. Add request/response DTOs, service or repository ports, and the use case in `src/application/`.
3. Implement or extend the required adapter in `src/infrastructure/`.
4. Describe the HTTP contract in `src/presentation/api/`, then connect it to application behavior through a controller in `src/presentation/http/controllers/`.
5. Compose any new Effect services in the corresponding module and verify the feature with the project checks.

The Worker entry point, `src/index.ts`, composes the presentation, application, and infrastructure layers. API definitions provide typed contracts and OpenAPI output; controllers translate HTTP requests into application workflows. Infrastructure adapters satisfy application ports, keeping use cases decoupled from the chosen persistence and service implementations.

## Technology

- [Bun](https://bun.com/) 1.4.5+ — package manager and JavaScript runtime
- [Effect](https://effect.website/) — typed application logic, dependency composition, HTTP, cryptography, and UI
- [Cloudflare Workers](https://developers.cloudflare.com/workers/) — serverless runtime
- [Cloudflare D1](https://developers.cloudflare.com/d1/) — SQLite database
- [Drizzle ORM](https://orm.drizzle.team/) — database schema and migrations
- [Vite Plus](https://viteplus.dev/) — development and build tooling
- [Tailwind CSS](https://tailwindcss.com/) — utility-first styling
- [TypeScript](https://www.typescriptlang.org/) — strict, type-safe implementation

## Prerequisites

- Bun 1.4.5 or later
- A Cloudflare account with Workers and D1 access for deployment and database operations
- OpenSSL, if generating Ed25519 keys locally

## Installation

```bash
bun install
```

## Configuration

Copy the example environment file for local development:

```bash
cp .env.example .env
```

The Worker configuration uses these values:

| Variable | Description |
| --- | --- |
| `APP_NAME` | Application name used in authentication metadata |
| `PRIVATE_KEY_PEM` | Ed25519 PKCS8 private key for signing tokens |
| `PUBLIC_KEY_PEM` | Matching Ed25519 public key for token verification |
| `CORS_ORIGIN` | Comma-separated list of allowed origins |

Cloudflare bindings and secrets are declared in `cloudflare.config.ts`. For deployed Workers, configure credentials as Cloudflare secrets and keep private keys out of source control.

To generate an Ed25519 key pair with OpenSSL:

```bash
openssl genpkey \
  -algorithm ED25519 \
  -out jwt-ed25519-private.pem

openssl pkey \
  -in jwt-ed25519-private.pem \
  -pubout \
  -out jwt-ed25519-public.pem
```

Set `PRIVATE_KEY_PEM` and `PUBLIC_KEY_PEM` to the contents of the generated files.

## Database

Generate Drizzle migrations from the schema:

```bash
bun run db:generate
```

Apply migrations to the D1 database configured in `cloudflare.config.ts`:

```bash
bun run db:migrate
```

## Development

Prepare the generated configuration and start the local Worker:

```bash
bun run prepare
bun run dev
```

The Vite development server uses port `3000` by default.

## API documentation

The Worker serves interactive API documentation at `/docs` and the generated OpenAPI document at `/openapi.json`. API routes are grouped under `/api/auth`; consult the generated specification for the current endpoint contracts.

## Common commands

| Command | Description |
| --- | --- |
| `bun run dev` | Start the local Worker development server |
| `bun run build` | Create a Cloudflare deployment build |
| `bun run deploy` | Deploy the Worker with Wrangler |
| `bun run db:generate` | Generate Drizzle migrations |
| `bun run db:migrate` | Apply migrations to the configured D1 database |
| `bun run typecheck` | Generate Worker types and run type checks |
| `bun run prepare` | Generate the Vite Plus/Cloudflare configuration |
| `bunx oxfmt` | Format source files |
| `bunx oxlint` | Lint source files |

## Deployment

```bash
bun run build
bun run deploy
```

Before deploying, configure the Worker and D1 binding in `cloudflare.config.ts`, and set the required Cloudflare secrets and environment values.

## License

MIT. See [LICENSE](LICENSE).
