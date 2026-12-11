# TypeScript monorepo starter

A minimal Bun API + Next.js App Router workspace. TypeScript is used throughout; Zod is the runtime schema/validation layer.

## Requirements

- Bun (current stable)
- A supported Node.js runtime for Next.js tooling

## Install and run

```bash
bun install
bun run --filter @boilerplate/api dev
bun run --filter @boilerplate/frontend dev
```

The API exposes `GET /health`. Default bind address is `0.0.0.0:8080`; override with validated `API_HOST` and `API_PORT`.

## Project layout

- `apps/api`: Bun HTTP API. Uses Bun.serve routing and its native `error` callback.
- `apps/frontend/src/app`: Next.js route and layout composition.
- `apps/frontend/src/features`: feature modules (create per feature).
- `apps/frontend/src/entities`: domain-facing UI models (create when needed).
- `apps/frontend/src/shared`: cross-feature UI and utilities.
- `packages`: code intentionally shared across apps.

Avoid creating abstractions before a real use case requires them. Keep dependencies explicit and validate external input with Zod.

## Quality gates

```bash
bun run build
bun run format:check
bun run lint
bun run typecheck
bun run test
```

CI uses a frozen Bun lockfile. Commit `bun.lock` whenever dependencies change.



