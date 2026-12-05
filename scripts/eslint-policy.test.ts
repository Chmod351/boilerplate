import { ESLint } from "eslint";
import { describe, expect, test } from "bun:test";

describe("repository ESLint policy", () => {
  test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText('throw "literal";', {
      filePath: "apps/api/domain/users/service.ts",
    });

    expect(result?.messages.map((message) => message.ruleId)).toContain(
      "@typescript-eslint/only-throw-error",
    );
  });

  test("rejects dependencies that violate API layer boundaries", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { repository } from "../../infra/db/repositories/user-repository";',
      { filePath: "apps/api/domain/users/service.ts" },
    );

    expect(result?.messages.map((message) => message.ruleId)).toContain(
      "boundaries/dependencies",
    );
  });

  test("allows the health integration test to import its router", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { routes } from "../../http/router";',
      { filePath: "apps/api/test/integration/health.test.ts" },
    );

    expect(result?.errorCount).toBe(0);
  });
});
