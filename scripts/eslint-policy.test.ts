import { ESLint } from "eslint";
import { describe, expect, test } from "bun:test";

describe("repository ESLint policy", () => {
  test("rejects throw literals in API code", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText("throw \"literal\";", {
      filePath: "apps/api/domain/users/__policy_fixture__.ts",
    });
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain("@typescript-eslint/only-throw-error");
  });

  test("rejects forbidden relative import traversal", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      'import { forbidden } from "../../api/domain/users/rules";',
      {
        filePath: "apps/frontend/src/features/__policy_fixture__/entry.ts",
      },
    );
    const ruleIds = result?.messages.map((message) => message.ruleId);

    expect(ruleIds).toContain("no-restricted-imports");
  });
});
