import { ESLint } from "eslint";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

const eslint = new ESLint();

async function assertRuleViolation(
  source: string,
  filePath: string,
  ruleId: string,
): Promise<void> {
  const [result] = await eslint.lintText(source, { filePath });
  assert.ok(
    result?.messages.some((message) => message.ruleId === ruleId),
    JSON.stringify(result?.messages),
  );
}

async function assertNoRuleViolation(
  source: string,
  filePath: string,
  ruleId: string,
): Promise<void> {
  const [result] = await eslint.lintText(source, { filePath });
  assert.ok(
    !result?.messages.some((message) => message.ruleId === ruleId),
    JSON.stringify(result?.messages),
  );
}

async function assertBoundaryViolation(
  source: string,
  filePath: string,
  ruleId: string,
): Promise<void> {
  const [result] = await eslint.lintText(source, { filePath });
  assert.ok(
    result?.messages.some((message) => message.ruleId === ruleId),
    JSON.stringify(result?.messages),
  );
}

void describe("repository architecture boundaries", () => {
  void test("shared frontend modules cannot import features", async () => {
    await assertBoundaryViolation(
      `import Feature from "../features/fixture/architecture-policy.fixture";
export { Feature };`,
      "apps/frontend/src/shared/architecture-policy.fixture.ts",
      "boundaries/dependencies",
    );
  });

  void test("shared packages cannot import application code", async () => {
    await assertBoundaryViolation(
      `import { env } from "../../apps/api/env";
export { env };`,
      "packages/shared/types.ts",
      "no-restricted-imports",
    );
  });

  void test("application modules cannot import HTTP transport", async () => {
    await assertBoundaryViolation(
      `import { routes } from "../http/router";
export { routes };`,
      "apps/api/application/architecture-policy.fixture.ts",
      "boundaries/dependencies",
    );
  });

  void test("API HTTP modules cannot import infrastructure", async () => {
    await assertBoundaryViolation(
      `import { database } from "../infra/db";
export { database };`,
      "apps/api/http/router.ts",
      "no-restricted-imports",
    );
  });

  void test("domain modules cannot import infrastructure", async () => {
    await assertBoundaryViolation(
      `import { database } from "../../infra/db";
export { database };`,
      "apps/api/domain/users/architecture-policy.fixture.ts",
      "no-restricted-imports",
    );
  });

  void test("domain modules cannot import HTTP transport", async () => {
    await assertBoundaryViolation(
      `import { routes } from "../../http/router";
export { routes };`,
      "apps/api/domain/users/architecture-policy.fixture.ts",
      "no-restricted-imports",
    );
  });

  void test("HTTP modules cannot import domain implementation directly", async () => {
    await assertBoundaryViolation(
      `import { userRules } from "../domain/users/rules";
export { userRules };`,
      "apps/api/http/users/architecture-policy.fixture.ts",
      "boundaries/dependencies",
    );
  });
});

void describe("API source policies", () => {
  void test("API modules cannot write directly to the console", async () => {
    await assertRuleViolation(
      `console.log("debug");`,
      "apps/api/application/console.fixture.ts",
      "no-console",
    );
  });

  void test("API source cannot compare values to string literals", async () => {
    await assertRuleViolation(
      `const status = "active";
if (status === "active") {
  process.stdout.write(status);
}`,
      "apps/api/application/magic-string.fixture.ts",
      "local/no-magic-string-comparisons",
    );
  });

  void test("API source cannot compare values to static templates", async () => {
    await assertRuleViolation(
      `const state = \`active\`;
if (state === \`active\`) {
  process.stdout.write(state);
}`,
      "apps/api/application/template-magic-string.fixture.ts",
      "local/no-magic-string-comparisons",
    );
  });

  void test("typeof checks remain valid and do not count as magic strings", async () => {
    await assertNoRuleViolation(
      `if (typeof value === "string") {
  process.stdout.write(value);
}`,
      "apps/api/application/type-guard.fixture.ts",
      "local/no-magic-string-comparisons",
    );
  });
});
