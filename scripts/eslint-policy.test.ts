import { ESLint } from "eslint";
import { describe, test } from "node:test";
import assert from "node:assert/strict";

void describe("repository ESLint policy", () => {
  void test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText('throw "literal";', {
      filePath: "apps/api/domain/shared/domain-error.ts",
    });

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "@typescript-eslint/only-throw-error",
      ),
    );
  });

  void test("rejects domain imports of infrastructure", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { repository } from "../../infra/user-repository";
export { repository };`,
      { filePath: "apps/api/domain/shared/domain-error.ts" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "no-restricted-imports",
      ),
      JSON.stringify(result?.messages),
    );
  });

  void test("allows health tests to import the router", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { routes } from "../../http/router";\nexport { routes };',
      { filePath: "apps/api/test/integration/health.test.ts" },
    );

    assert.equal(result?.errorCount, 0);
  });
});
