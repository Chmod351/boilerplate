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

  void test("rejects domain imports of infrastructure", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { repository } from "../../infra/user-repository";
export { repository };`,
      { filePath: "apps/api/domain/users/service.ts" },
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

void describe("frontend ESLint policies", () => {
  void test("requires complete useEffect dependency arrays", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useEffect } from "react";
function Example({ value }: { value: string }) {
  useEffect(() => {
    document.title = value;
  }, []);
  return null;
}`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/exhaustive-deps",
      ),
      JSON.stringify(result?.messages),
    );
  });

  void test("rejects impure calculations inside useMemo", async () => {
    const eslint = new ESLint();
    const [result] = await eslint.lintText(
      `import { useMemo } from "react";
function Example() {
  const value = useMemo(() => Date.now(), []);
  return <span>{value}</span>;
}`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/purity",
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
}`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/set-state-in-effect",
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
    Math.random();
  }, []);
  return <span>{String(value)}</span>;
}`,
      { filePath: "apps/frontend/src/app/page.tsx" },
    );

    assert.ok(
      result?.messages.some(
        (message) => message.ruleId === "react-hooks/use-memo",
      ),
      JSON.stringify(result?.messages),
    );
  });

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
        (message) => message.ruleId === "no-restricted-imports",
      ),
      JSON.stringify(result?.messages),
    );
  });
});
