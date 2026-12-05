import { describe, expect, test } from "bun:test";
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

describe("TypeScript compiler policy", () => {
  for (const configPath of [
    "apps/api/tsconfig.json",
    "apps/frontend/tsconfig.json",
  ]) {
    test(configPath + " preserves strict compiler options", () => {
      const config = readConfigFile(configPath, sys.readFile);
      expect(config.error).toBeUndefined();

      const parsed = parseJsonConfigFileContent(
        config.config,
        sys,
        configPath.slice(0, configPath.lastIndexOf("/")),
      );

      for (const option of requiredOptions) {
        expect(parsed.options[option]).toBe(true);
      }
    });
  }
});
