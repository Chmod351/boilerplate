import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const strictTypeCheckedRules = tseslint.configs.strictTypeChecked.reduce(
  (acc, cfg) => ({ ...acc, ...cfg.rules }),
  {},
);

const stylisticTypeCheckedRules = tseslint.configs.stylisticTypeChecked.reduce(
  (acc, cfg) => ({ ...acc, ...cfg.rules }),
  {},
);

const eslintConfig = defineConfig([
  js.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx", "**/*.mts"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "frontend", pattern: "apps/frontend/**/*" },
        { type: "api", pattern: "apps/api/**/*" },
        { type: "shared", pattern: "packages/shared/**/*" },
      ],
    },
    rules: {
      ...strictTypeCheckedRules,
      ...stylisticTypeCheckedRules,

      /* 1. ZERO TYPE TRAPS */
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-expect-error": "allow-with-description",
          minimumDescriptionLength: 15,
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message:
            "Use a typed, validated env module instead of reading process.env directly.",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../../*"],
              message:
                "Avoid deep relative imports; use path aliases or defined boundaries.",
            },
          ],
        },
      ],
      "max-params": ["error", 5],
      "max-statements": ["error", 20],

      /* 2. DETERMINISTIC PROMISES & ASYNC */
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",

      /* 3. COMPLEXITY & FILE SIZE CONTROL */
      "max-lines": [
        "error",
        { max: 350, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 10],
      "max-depth": ["error", 3],
      "no-console": ["error", { allow: ["warn", "error"] }],

      /* 4. ARCHITECTURAL BOUNDARIES */
      "boundaries/element-types": "off",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { type: "frontend" },
              allow: [{ to: { element: { type: "shared" } } }],
            },
            {
              from: { type: "api" },
              allow: [{ to: { element: { type: "shared" } } }],
            },
            {
              from: { type: "shared" },
              allow: [{ to: { element: { type: "shared" } } }],
            },
          ],
        },
      ],
    },
  },

  {
    files: ["**/env.ts"],
    rules: {
      "no-restricted-properties": "off",
    },
  },

  // Frontend-specific overrides go here when needed, e.g.:
  // {
  //   files: ["apps/frontend/**/*.{ts,tsx}"],
  //   rules: { ... }
  // },
  {
    files: ["**/*.mjs", "**/*.cjs", "**/*.js"],
    languageOptions: {
      globals: globals.node,
    },
  },

  prettier,
  globalIgnores([
    "**/node_modules/**",
    "**/.next/**",
    "**/dist/**",
    "**/build/**",
    "**/out/**",
    "**/next-env.d.ts",
  ]),
]);

export default eslintConfig;
