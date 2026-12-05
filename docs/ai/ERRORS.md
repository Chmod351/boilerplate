# AI Error Log

Record errors that reveal a repeatable failure in reasoning, repository workflow,
architecture, configuration, or verification. Do not log trivial typos or every
ordinary debugging iteration.

## Required entry format

For each significant error, record:

- **Date / task:** when and where it happened.
- **Observed failure:** exact symptom or failed assumption.
- **Root cause:** evidence-based cause, not speculation.
- **Correction:** what changed.
- **Prevention:** deterministic check, regression test, skill, or instruction.
- **Promotion status:** issue fixed locally, enforced in CI, or still manual.

## Promotion rule

Prefer prevention in this order:

1. Add a regression test or executable validation.
2. Add a lint, type, schema, or CI rule when the condition is mechanically detectable.
3. Add or update a skill for contextual procedures.
4. Update `AGENTS.md` only for durable repository-wide behavior.

After adding a deterministic rule, add a negative fixture proving that the rule rejects
the invalid case. A rule without a failing fixture is not considered verified.

## Entries

### 2026-12-05 — ESLint configuration referenced a removed plugin rule

- **Observed failure:** CI stopped before linting source because
  `@typescript-eslint/no-throw-literal` was not present in the installed plugin.
- **Root cause:** Configuration referenced a rule removed from the current
  typescript-eslint release.
- **Correction:** Replace it with `@typescript-eslint/only-throw-error`.
- **Prevention:** Add an ESLint policy regression test and run lint in CI and hooks.
- **Promotion status:** Rule and regression test added; awaiting CI verification.
