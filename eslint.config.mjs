import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import nextVitals from "eslint-config-next/core-web-vitals";
import reactHooks from "eslint-plugin-react-hooks";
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
  ...nextVitals.map((config) => ({
    ...config,
    files: ["apps/frontend/**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
  })),
  {
    files: ["**/*.{ts,tsx,mts}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: {},
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      boundaries,
    },
    settings: {
      "boundaries/files": [
        { pattern: "apps/api/index.ts", category: "api-entry" },
        { pattern: "apps/api/env.ts", category: "api-config" },
      ],
      "boundaries/elements": [
        { type: "frontend-route", pattern: "apps/frontend/src/app/**/*" },
        {
          type: "frontend-feature",
          pattern: "apps/frontend/src/features/*/**/*",
        },
        {
          type: "frontend-entity",
          pattern: "apps/frontend/src/entities/*/**/*",
        },
        { type: "frontend-shared", pattern: "apps/frontend/src/shared/**/*" },
        { type: "api-http", pattern: "apps/api/http/**/*" },
        { type: "api-domain", pattern: "apps/api/domain/**/*" },
        { type: "api-infra", pattern: "apps/api/infra/**/*" },
        { type: "api-shared", pattern: "apps/api/shared/**/*" },
        { type: "shared-package", pattern: "packages/*/**/*" },
      ],
    },
    rules: {
      ...strictRules,
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
      "@typescript-eslint/consistent-type-exports": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "error",
      "@typescript-eslint/no-unsafe-type-assertion": "error",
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
          message: "Read process.env only in the validated env module.",
        },
      ],
      "no-floating-promises": "off",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/return-await": ["error", "always"],
      "max-params": ["error", 4],
      "max-statements": ["error", 18],
      "max-lines": [
        "error",
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 8],
      "max-depth": ["error", 3],
      "no-console": ["error", { allow: ["warn", "error", "info"] }],
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { element: { type: "frontend-route" } },
              allow: {
                to: {
                  element: {
                    types: [
                      "frontend-feature",
                      "frontend-entity",
                      "frontend-shared",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "frontend-feature" } },
              allow: {
                to: {
                  element: {
                    types: [
                      "frontend-feature",
                      "frontend-entity",
                      "frontend-shared",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "frontend-entity" } },
              allow: {
                to: {
                  element: { types: ["frontend-entity", "frontend-shared"] },
                },
              },
            },
            {
              from: { element: { type: "frontend-shared" } },
              allow: { to: { element: { type: "frontend-shared" } } },
            },
            {
              from: { file: { categories: "api-entry" } },
              allow: {
                to: {
                  element: { type: "api-http" },
                  file: { categories: "api-config" },
                },
              },
            },
            {
              from: { element: { type: "api-http" } },
              allow: {
                to: { element: { types: ["api-domain", "api-shared"] } },
              },
            },
            {
              from: { element: { type: "api-domain" } },
              allow: {
                to: { element: { types: ["api-domain", "api-shared"] } },
              },
            },
            {
              from: { element: { type: "api-infra" } },
              allow: {
                to: {
                  element: { types: ["api-domain", "api-shared", "api-infra"] },
                },
              },
            },
            {
              from: { element: { type: "api-shared" } },
              allow: { to: { element: { type: "api-shared" } } },
            },
            {
              from: { element: { type: "shared-package" } },
              allow: { to: { element: { type: "shared-package" } } },
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../../infra/**",
                "../../../infra/**",
                "../../../../infra/**",
              ],
              message:
                "API domain code must depend on abstractions, not infrastructure.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/**/*.ts"],
    rules: {
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/only-throw-error": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.name='setTimeout']",
          message: "Use an explicit scheduler abstraction only where needed.",
        },
        {
          selector: "CallExpression[callee.name='setInterval']",
          message: "Use an explicit scheduler abstraction only where needed.",
        },
      ],
    },
  },
  {
    ...reactHooks.configs.flat["recommended-latest"],
    files: ["apps/frontend/**/*.{js,jsx,ts,tsx}"],
    rules: {
      ...reactHooks.configs.flat["recommended-latest"].rules,
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "react-hooks/set-state-in-effect": "error",
    },
  },
  {
    files: ["apps/frontend/**/*.{ts,tsx}"],
    settings: { react: { version: "19.2" } },
    rules: {
      "@next/next/no-html-link-for-pages": "off",
      "react/jsx-no-useless-fragment": "error",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "react-hooks/purity": "error",
      "react-hooks/immutability": "error",
      "react-hooks/set-state-in-effect": "error",
      "react-hooks/use-memo": "error",
      "react/no-array-index-key": "error",
      "react/no-danger": "error",
      "react/prop-types": "off",
      "jsx-a11y/alt-text": "error",
      "jsx-a11y/anchor-has-content": "error",
      "jsx-a11y/aria-props": "error",
      "jsx-a11y/aria-proptypes": "error",
      "jsx-a11y/aria-unsupported-elements": "error",
      "jsx-a11y/click-events-have-key-events": "error",
      "jsx-a11y/interactive-supports-focus": "error",
      "jsx-a11y/no-autofocus": "error",
      "jsx-a11y/no-static-element-interactions": "error",
    },
  },
  {
    files: [
      "apps/frontend/src/features/**/*.tsx",
      "apps/frontend/src/features/**/*.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../../app/**",
                "../../../app/**",
                "../../../../app/**",
                "@/app/**",
              ],
              message: "Frontend features cannot import route modules.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/frontend/src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../features/**",
                "../../features/**",
                "../../../features/**",
                "../entities/**",
                "../../entities/**",
                "../../../entities/**",
                "@/features/**",
                "@/entities/**",
              ],
              message: "Shared frontend cannot import features or entities.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["packages/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../../apps/**", "../../../apps/**", "@/apps/**"],
              message: "Shared packages must not import application code.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/http/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["../infra/**", "../../infra/**", "../../../infra/**"],
              message: "API HTTP cannot import infrastructure.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/env.ts"],
    rules: { "no-restricted-properties": "off" },
  },
  {
    files: ["**/*.mjs", "**/*.cjs", "**/*.js"],
    languageOptions: { globals: globals.node },
  },
  prettier,
  globalIgnores([
    "**/node_modules/**",
    "**/.next/**",
    "**/dist/**",
    "**/build/**",
    "**/out/**",
    "**/next-env.d.ts",
    "**/bun.lock",
  ]),
]);
