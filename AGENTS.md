# AGENTS.md

## Stack & Commands

- Runtime/package manager: Bun (`bun.lock`).
- Always run checks before finishing a task:
  - `bun run typecheck`
  - `bun run lint`
  - `bun run test`

## Skills (Read Before Editing)

Consult the relevant skill in `skills/` before implementing changes:

- TypeScript design, types, and errors: `skills/typescript-best-practices/SKILL.md`
- Tests and test quality: `skills/testing-best-practices/SKILL.md`
- Module structure and scope boundaries: `skills/code-structure/SKILL.md`
- Root-cause debugging: `skills/debugging/SKILL.md`

## Rules

- Keep changes strictly scoped to the requested task; do not refactor unrelated code.
- Do not add speculative abstractions or unrequested dependencies.
- Report exact commands run and their results when finishing.
