import { ESLint } from "eslint";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

void describe("frontend architecture policies", () => {
  void test("rejects features importing App Router pages", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import Page from "../../app/page";
export { Page };`,
      {
        filePath:
          "apps/frontend/src/features/fixture/architecture-policy.fixture.tsx",
      },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "boundaries/dependencies",
      ),
      JSON.stringify(result?.messages),
    );
  });
});
