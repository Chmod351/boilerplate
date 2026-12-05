import { ESLint } from "eslint";
import { describe, expect, test } from "bun:test";

describe("repository ESLint policy", () => {
  test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText('throw "literal";', {
      filePath: "apps/api/domain/users/service.ts",
    });
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain("@typescript-eslint/only-throw-error");
  });

  test("rejects dependencies that violate API layer boundaries", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { router } from "../../http/router";',
      {
        filePath: "apps/api/domain/users/service.ts",
      },
    );
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain("boundaries/dependencies");
  });
});
