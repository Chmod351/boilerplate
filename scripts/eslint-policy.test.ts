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

  test("rejects forbidden relative import traversal", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { forbidden } from "../../api/domain/users/rules";',
      {
        filePath:
          "apps/frontend/src/features/__policy_fixture__/entry.ts",
      },
    );

    expect(result?.messages.some((message) =>
      message.ruleId === "no-restricted-imports"
    )).toBe(true);
  });
});
