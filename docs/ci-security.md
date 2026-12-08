# CI and Repository Security

## Automated checks

Every pull request runs the production build, API smoke test, formatting, ESLint,
TypeScript checks, and the test suite through the `quality` status check.

The repository also uses:

- GitHub CodeQL analysis for JavaScript/TypeScript and GitHub Actions.
- GitGuardian secret scanning on pull requests.
- `bun audit --audit-level=high` to fail CI on high or critical dependency advisories.
- Dependabot updates for Bun dependencies and GitHub Actions on a weekly schedule.
- SHA-pinned GitHub Actions and a read-only `contents` permission in the CI workflow.

## Default-branch ruleset

The repository has an active ruleset named `quality` targeting the default branch.
It prevents branch deletion and force-pushes and requires pull requests.

The ruleset currently has **no required status checks configured**. Checks that run
in CI do not become merge requirements automatically.

In GitHub, open **Settings → Rules → Rulesets → quality**, then add these required
checks:

- `quality`
- `Analyze (javascript-typescript)`
- `Analyze (actions)`
- `GitGuardian Security Checks`

Enable strict status checks so the branch must be up to date before merging.
The ruleset currently requires zero approving reviews; keep that setting unless
another maintainer is available to approve pull requests.

## Release and deployment

The current workflow is CI only. It builds and validates the application; it does
not publish a release or deploy to a hosting environment. Release and deployment
automation should be introduced separately, with explicit environments and
least-privilege credentials.
