import { ESLint } from "eslint";
import { describe, test } from "node:test";
import assert from "node:assert/strict";

void describe("repository ESLint policy", () => {
  void test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText('throw "literal";', {
      filePath: "apps/api/domain/users/service.ts",
    });

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "@typescript-eslint/only-throw-error",
      ),
    );
  });

  void test("rejects dependencies that violate API layer boundaries", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { repository } from "../../infra/db/repositories/user-repository";',
      { filePath: "apps/api/domain/users/service.ts" },
    );
    assert.ok(repository);

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "boundaries/dependencies",
      ),
      JSON.stringify(result?.messages),
    );
  });

  void test("allows the health integration test to import its router", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { routes } from "../../http/router";',
      { filePath: "apps/api/test/integration/health.test.ts" },
    );
    assert.ok(routes);

    assert.equal(result?.errorCount, 0);
  });
});
