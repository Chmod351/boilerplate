# Architecture

## Workspace boundaries

This repository is a Bun-managed TypeScript monorepo:

- `apps/api`: HTTP transport, application use cases, domain rules, infrastructure,
  and validated runtime configuration.
- `apps/frontend`: Next.js App Router application.
- `packages/shared`: versioned-at-source contracts intentionally consumed by both
  the API and frontend. It contains transport schemas, DTOs, and inferred wire types.
- `scripts`: repository tooling and executable architecture policies.

Do not put every type in `packages/shared`. A type belongs there only when it is
part of a contract crossing an application boundary. Persistence records, domain
entities, repository models, and internal function types stay with their owner.

## API architecture

The API uses feature-oriented modules with explicit Clean Architecture boundaries:

```text
apps/api/
  application/
    errors/
    health/
    ports/
  domain/
    <feature>/
  http/
    <feature>/
    error-handler.ts
    request-logger.ts
    response-handler.ts
    router.ts
  infra/
    db/
    logger.ts
  shared/
    constants/
  env.ts
  index.ts
```

### Responsibilities

- **HTTP** owns routes, controllers, request parsing, HTTP status codes, and
  serialization. It translates transport input into application calls and
  application results into HTTP responses.
- **Application** owns use cases, orchestration, application-level errors, and
  ports required by use cases. It coordinates domain behavior; it does not know
  about HTTP, SQL, Bun, or concrete infrastructure.
- **Domain** owns feature business rules, entities, value objects, and
  domain-specific errors. It must not import HTTP, application, infrastructure,
  database libraries, or runtime APIs.
- **Infrastructure** implements application ports and contains I/O adapters:
  database repositories, external API clients, queues, and logging transports.
  It may depend on application contracts and domain types, never on HTTP.
- **Composition root** (`apps/api/index.ts`) wires concrete infrastructure,
  application services, HTTP routes, and validated configuration.

Dependency direction:

```text
HTTP ───────> Application ───────> Domain
                  ^                  ^
                  |                  |
Infrastructure ───┘──────────────────┘

Composition root wires the concrete implementations.
```

HTTP must call application use cases rather than importing domain services
directly. Infrastructure implements ports declared by application. Domain is
the innermost layer and has no dependency on outer layers.

Feature-specific code belongs under its feature. Do not create global
`constants.ts`, `types.ts`, or `errors.ts` dumping grounds. Keep constants,
types, and errors close to the module that owns their meaning. Export a constant
only when another module needs that concept.

## Shared API contracts

`packages/shared` is the single source of truth for data crossing the API
boundary:

- Zod schemas for request/response payloads that are shared.
- DTO and response types inferred from those schemas.
- API error-code vocabulary and the standard problem-details contract.

The frontend should infer types from these contracts instead of redeclaring
backend response shapes. The API validates incoming external data at the
transport boundary. Internal domain types are not exported merely to avoid
writing a separate DTO. `apps/api/shared` is reserved for backend-only
cross-cutting primitives; it is not a second contract package.

## HTTP response conventions

### Success

All successful JSON responses use one envelope:

```json
{
  "data": {
    "id": "resource-id"
  }
}
```

The HTTP status is authoritative and is not duplicated in the success body.
Use `successResponse(data)`; do not construct response envelopes in individual
routes.

### Errors

Errors follow [RFC 9457 — Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457),
with a stable `code` extension:

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "The requested resource was not found.",
  "code": "NOT_FOUND"
}
```

The `status` field mirrors the HTTP status because RFC 9457 defines it as part
of the problem-details document. `error-handler.ts` is the only place that
maps application errors to HTTP status codes and public error payloads.
Unexpected errors always become a generic 500 response; internal messages and
stack traces must not be sent to clients.

Use `ApplicationError` for expected application failures. Domain-specific
errors remain in their owning feature and are translated by an application
boundary before reaching HTTP. Do not throw arbitrary strings or handcraft
error responses inside routes.

## Logging and observability

Use the `Logger` application port. The current infrastructure adapter emits
one JSON object per line to stdout/stderr with timestamp, level, environment,
message, and structured context. HTTP requests record method, path, status,
and duration. Errors are serialized centrally; stack traces are emitted only
in development.

Do not use `console.log`, `console.info`, or ad hoc error output in API code.
The logger is deliberately an adapter: containers and hosting platforms can
collect the JSON stream without coupling application code to a vendor.
This provides structured logs, not distributed tracing or metrics. Add
OpenTelemetry or a managed telemetry exporter only when the deployment needs
those signals; do not pretend that logging alone is full observability.

## Constants and magic strings

- Use named constants for finite vocabularies: statuses, roles, event names,
  error codes, and protocol states. For example:

  ```ts
  export const ORDER_STATUS = {
    PENDING: "pending",
    CONFIRMED: "confirmed",
    CANCELLED: "cancelled",
  } as const;

  export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
  ```

- Derive union types from `as const` objects or tuples rather than maintaining
  a separate handwritten union.
- Keep constants in the owning feature or shared contract package when they
  cross the API boundary.
- Direct string-literal equality comparisons are rejected by the custom ESLint
  rule. A `typeof value === "string"` type guard is explicitly allowed.
- Do not replace every string literal with a constant. Human-readable copy,
  URLs, schema messages, and one-off values are not automatically dictionaries.

## Deterministic quality gates

`bun run verify` is the handoff gate. It builds applications, runs the
repository guard, formatting, lint, type checks, and tests.

- ESLint boundaries enforce allowed layer dependencies.
- Architecture policy tests include negative fixtures proving forbidden
  dependencies and magic-string comparisons fail.
- The repository guard rejects empty TypeScript source files and malformed or
  incomplete workspace package manifests.
- Strict TypeScript options, Zod boundary validation, and explicit return types
  reduce implicit contracts.
- No test skipping/focusing, ignored type errors, or lint bypasses.

A new layer or dependency direction must update the architecture documentation,
ESLint boundaries, and a negative policy test in the same change.

## Established conventions and references

- [Clean Architecture — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html):
  dependency direction and separation of policy from details.
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457): standard HTTP problem details.
- [Zod documentation](https://zod.dev/): runtime schemas and inferred TypeScript types.
- [ESLint custom rules](https://eslint.org/docs/latest/extend/custom-rules):
  AST-based enforcement for repository-specific conventions.
- [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries):
  executable module-boundary constraints.
- [Bun HTTP server](https://bun.sh/docs/runtime/http/server): API runtime and route handling.

When an established standard fits, adopt it and document the link. Introduce a
custom convention only where the standard does not cover the repository's needs.
