import { ESLint } from "eslint";
import { describe, expect, test } from "bun:test";

describe("repository ESLint policy", () => {
  test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText("throw \"literal\";", {
      filePath: "apps/api/domain/users/__policy_fixture__.ts",
    });

    expect(result?.messages.some((message) =>
      message.ruleId === "@typescript-eslint/only-throw-error"
    )).toBe(true);
  });

  test("rejects cross-layer relative imports from frontend features", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { userRules } from "../../../../apps/api/domain/users/rules";',
      {
        filePath:
          "apps/frontend/src/features/__policy_fixture__/entry.ts",
      },
    );

    expect(result?.messages.some((message) =>
      message.ruleId === "no-restricted-imports" ||
      message.ruleId === "boundaries/dependencies"
    )).toBe(true);
  });
});
