import { ESLint } from "eslint";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

const eslint = new ESLint();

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

  void test("API HTTP modules cannot import infrastructure", async () => {
    await assertBoundaryViolation(
      `import { database } from "../infra/db";
export { database };`,
      "apps/api/http/router.ts",
      "no-restricted-imports",
    );
  });
});
