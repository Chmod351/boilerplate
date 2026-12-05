# Architecture

## Workspace

This repository is a Bun-managed TypeScript monorepo:

- `apps/api`: HTTP entry point, request handling, domain behavior, infrastructure,
  and validated runtime configuration.
- `apps/frontend`: Next.js App Router application.
- `packages/*`: code deliberately shared by multiple applications.

## Dependency Direction

### API

- Entry point wires HTTP and validated configuration.
- HTTP controllers/routes depend on domain and shared modules.
- Domain code may depend on domain code and shared primitives; it must not depend
  on HTTP handlers or infrastructure.
- Infrastructure may implement domain-facing capabilities, but domain rules should
  not import infrastructure.
- Environment access belongs in the validated environment module.

### Frontend

- App routes compose features, entities, and shared UI.
- Features may depend on other features, entities, and shared modules.
- Entities may depend on entities and shared modules.
- Shared modules must not depend on feature or entity code.

### Shared Packages

Packages must not import application-specific implementation. Apps may consume
shared packages; package-to-package dependencies should remain explicit.

## Enforcement

ESLint's `boundaries/dependencies` policy and TypeScript strict compiler options
are executable architecture constraints. Their behavior is tested with negative
policy fixtures under `scripts/*.test.ts`.

When adding a new layer, update the ESLint element definitions, allowed dependency
policies, architecture documentation, and policy tests in the same change.
