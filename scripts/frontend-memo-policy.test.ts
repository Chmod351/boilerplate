import { ESLint } from "eslint";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

void describe("frontend memoization policies", () => {
  void test("rejects impure calculations inside useMemo", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useMemo } from "react";
function Example() {
  const value = useMemo(() => Date.now(), []);
  return <span>{value}</span>;
}
export { Example };`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/purity",
      ),
      JSON.stringify(result?.messages),
    );
  });

  void test("rejects useMemo callbacks without a returned value", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useMemo } from "react";
function Example() {
  const value = useMemo(() => {
    void Math.random();
  }, []);
  return <span>{String(value)}</span>;
}
export { Example };`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/void-use-memo",
      ),
      JSON.stringify(result?.messages),
    );
  });
});
