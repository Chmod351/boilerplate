# Contributing

1. Create a focused branch and define the acceptance criteria.
2. Read `AGENTS.md`, the architecture document when relevant, and applicable skills.
3. Implement the smallest complete change and add regression coverage.
4. Run `bun run verify`; fix the cause of failures rather than bypassing checks.
5. Review the complete diff for scope, secrets, generated files, and unintended changes.
6. Open a pull request. Merge only after required CI checks pass.

Local Husky hooks provide early feedback. They are not a security boundary and can be
bypassed; GitHub required checks and branch protection are the merge enforcement layer.
