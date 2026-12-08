import { ESLint } from "eslint";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

void describe("frontend effect policies", () => {
  void test("requires complete useEffect dependency arrays", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useEffect } from "react";
function Example({ value }: { value: string }) {
  useEffect(() => {
    document.title = value;
  }, []);
  return null;
}
export { Example };`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/exhaustive-deps",
      ),
      JSON.stringify(result?.messages),
    );
  });

  void test("rejects synchronous state updates inside useEffect", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useEffect, useState } from "react";
function Example() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(count + 1);
  }, [count]);
  return <span>{count}</span>;
}
export { Example };`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/set-state-in-effect",
      ),
      JSON.stringify(result?.messages),
    );
  });
});
