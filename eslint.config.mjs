import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const strictRules = Object.assign(
  {},
  ...tseslint.configs.strictTypeChecked.map((config) => config.rules ?? {}),
  ...tseslint.configs.stylisticTypeChecked.map((config) => config.rules ?? {}),
);

export default defineConfig([
  js.configs.recommended,
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { "@typescript-eslint": tseslint.plugin, boundaries },
    settings: {
      "boundaries/elements": [
        { type: "frontend-route", pattern: "apps/frontend/src/app/**/*" },
        { type: "frontend-feature", pattern: "apps/frontend/src/features/*/**/*" },
        { type: "frontend-entity", pattern: "apps/frontend/src/entities/*/**/*" },
        { type: "frontend-shared", pattern: "apps/frontend/src/shared/**/*" },
        { type: "api-entry", pattern: "apps/api/index.ts" },
        { type: "api-http", pattern: "apps/api/http/**/*" },
        { type: "api-config", pattern: "apps/api/env.ts" },
        { type: "api-domain", pattern: "apps/api/domain/**/*" },
        { type: "api-infra", pattern: "apps/api/infra/**/*" },
        { type: "api-shared", pattern: "apps/api/shared/**/*" },
        { type: "shared-package", pattern: "packages/*/**/*" }
      ]
    },
    rules: {
      ...strictRules,
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports", fixStyle: "separate-type-imports" }],
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-unsafe-type-assertion": "error",
      "@typescript-eslint/ban-ts-comment": ["error", { "ts-ignore": true, "ts-nocheck": true, "ts-expect-error": "allow-with-description", minimumDescriptionLength: 15 }],
      "no-restricted-properties": ["error", { object: "process", property: "env", message: "Read process.env only in the validated env module." }],
      "no-restricted-imports": ["error", { patterns: [{ group: ["../../*"], message: "Use a stable alias or an approved layer boundary." }] }],
      "no-floating-promises": "off",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/return-await": ["error", "always"],
      "max-params": ["error", 4],
      "max-statements": ["error", 18],
      "max-lines": ["error", { max: 300, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["error", { max: 60, skipBlankLines: true, skipComments: true }],
      complexity: ["error", 8],
      "max-depth": ["error", 3],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "boundaries/element-types": ["error", {
        default: "disallow",
        rules: [
          { from: ["frontend-route"], allow: ["frontend-feature", "frontend-entity", "frontend-shared"] },
          { from: ["frontend-feature"], allow: ["frontend-feature", "frontend-entity", "frontend-shared"] },
          { from: ["frontend-entity"], allow: ["frontend-entity", "frontend-shared"] },
          { from: ["frontend-shared"], allow: ["frontend-shared"] },
          { from: ["api-entry"], allow: ["api-http", "api-config"] },
          { from: ["api-http"], allow: ["api-domain", "api-shared"] },
          { from: ["api-domain"], allow: ["api-domain", "api-shared"] },
          { from: ["api-infra"], allow: ["api-domain", "api-shared", "api-infra"] },
          { from: ["api-shared"], allow: ["api-shared"] },
          { from: ["shared-package"], allow: ["shared-package"] }
        ]
      }]
    }
  },
  {
    files: ["apps/api/**/*.ts"],
    rules: {
      "@typescript-eslint/explicit-function-return-type": ["error", { allowExpressions: true, allowTypedFunctionExpressions: true }],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/no-throw-literal": "error",
      "no-restricted-syntax": ["error",
        { selector: "CallExpression[callee.name='setTimeout']", message: "Use an explicit scheduler abstraction only where needed." },
        { selector: "CallExpression[callee.name='setInterval']", message: "Use an explicit scheduler abstraction only where needed." }
      ]
    }
  },
  {
    files: ["apps/frontend/**/*.{ts,tsx}"],
    rules: {
      "react/jsx-no-useless-fragment": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "react/no-array-index-key": "error",
      "react/no-danger": "error",
      "react/prop-types": "off"
    }
  },
  { files: ["**/env.ts"], rules: { "no-restricted-properties": "off" } },
  { files: ["**/*.mjs", "**/*.cjs", "**/*.js"], languageOptions: { globals: globals.node } },
  prettier,
  globalIgnores(["**/node_modules/**", "**/.next/**", "**/dist/**", "**/build/**", "**/out/**", "**/next-env.d.ts", "**/bun.lock"])
]);