# AGENTS.md

## Stack & Commands

- Runtime/package manager: Bun (`bun.lock`).
- Always run checks before finishing a task:
  - `bun run typecheck`
  - `bun run lint`
  - `bun run test`

## Skills (Read Before Editing)

Consult the relevant skill in `.agents/skills/` before implementing changes:

- TypeScript design, types, and errors: `.agents/skills/typescript-best-practices/SKILL.md`
- Tests and test quality: `.agents/skills/testing-best-practices/SKILL.md`
- Module structure and scope boundaries: `.agents/skills/code-structure/SKILL.md`
- Root-cause debugging: `.agents/skills/debugging/SKILL.md`

## Workspace Layout & Layer Boundaries

- `apps/api/`: Backend service (`domain/`, `http/`, `infra/`, `shared/`, `test/`).
  - Dependency direction: `http` -> `domain` <- `infra` (`domain/` must never import `http/` or `infra/`).
- `apps/frontend/`: Next.js frontend application.
- `packages/shared/`: Cross-app shared constants and types (`const.ts`, `types.ts`).
- `.agents/skills/adr/`: Accepted Architecture Decision Records — read before changing schema, auth, or workspace boundaries.

## Rules

- Keep changes strictly scoped to the requested task; do not refactor unrelated code.
- Do not add speculative abstractions or unrequested dependencies.
- Report exact commands run and their results when finishing.
