import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readConfigFile, parseJsonConfigFileContent, sys } from "typescript";

const requiredOptions = [
  "strict",
  "noUncheckedIndexedAccess",
  "noImplicitReturns",
  "noFallthroughCasesInSwitch",
  "noUnusedLocals",
  "noUnusedParameters",
  "noImplicitOverride",
  "exactOptionalPropertyTypes",
  "forceConsistentCasingInFileNames",
  "noPropertyAccessFromIndexSignature",
  "verbatimModuleSyntax",
] as const;

void describe("TypeScript compiler policy", () => {
  for (const configPath of [
    "apps/api/tsconfig.json",
    "apps/frontend/tsconfig.json",
  ]) {
    void test(configPath + " preserves strict compiler options", () => {
      const config = readConfigFile(configPath, (path) => sys.readFile(path));
      assert.equal(config.error, undefined);

      const parsed = parseJsonConfigFileContent(
        config.config,
        sys,
        configPath.slice(0, configPath.lastIndexOf("/")),
      );

      for (const option of requiredOptions) {
        assert.equal(parsed.options[option], true, `${configPath}: ${option}`);
      }
    });
  }
});
