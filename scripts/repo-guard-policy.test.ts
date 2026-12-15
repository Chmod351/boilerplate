import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  inspectEmptySource,
  inspectPackageManifest,
} from "./repo-guard-policies";

void describe("repository guard policies", () => {
  void test("rejects empty TypeScript source files", () => {
    assert.equal(inspectEmptySource("  \n", "apps/api/empty.ts").length, 1);
  });

  void test("rejects empty package manifests", () => {
    assert.equal(inspectPackageManifest("", "apps/api/package.json").length, 1);
  });

  void test("rejects application manifests with empty scripts", () => {
    const violations = inspectPackageManifest(
      JSON.stringify({
        name: "@boilerplate/api",
        private: true,
        scripts: {},
      }),
      "apps/api/package.json",
    );
    assert.ok(
      violations.some((violation) => violation.includes("[package-scripts]")),
    );
  });

  void test("rejects manifests without a package name", () => {
    const violations = inspectPackageManifest(
      JSON.stringify({ private: true, scripts: { test: "bun test" } }),
      "apps/api/package.json",
    );
    assert.ok(
      violations.some((violation) => violation.includes("[package-name]")),
    );
  });

  void test("accepts a complete workspace package manifest", () => {
    const violations = inspectPackageManifest(
      JSON.stringify({
        name: "@boilerplate/shared",
        private: true,
        type: "module",
        dependencies: { zod: "^4.6.7" },
      }),
      "packages/shared/package.json",
    );
    assert.deepEqual(violations, []);
  });
});
