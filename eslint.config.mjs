import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier";
import boundaries from "eslint-plugin-boundaries";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const strictRules = Object.assign(
  {},
  ...tseslint.configs.strictTypeChecked.map((config) => config.rules ?? {}),
  ...tseslint.configs.stylisticTypeChecked.map((config) => config.rules ?? {}),
);

const noMagicStringComparisons = {
  meta: {
    type: "problem",
    docs: {
      description: "Require named constants for string comparisons.",
    },
    schema: [],
    messages: {
      useConstant:
        "Do not compare against a string literal. Define a named constant or use a typed value.",
    },
  },
  create(context) {
    return {
      BinaryExpression(node) {
        if (!["===", "!==", "==", "!="].includes(node.operator)) {
          return;
        }
        const operands = [node.left, node.right];
        const literal = operands.find(
          (operand) =>
            (operand.type === "Literal" && typeof operand.value === "string") ||
            (operand.type === "TemplateLiteral" &&
              operand.expressions.length === 0),
        );
        if (!literal) {
          return;
        }
        const other = operands.find((operand) => operand !== literal);
        if (other?.type === "UnaryExpression" && other.operator === "typeof") {
          return;
        }
        context.report({ node: literal, messageId: "useConstant" });
      },
    };
  },
};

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
      local: {
        rules: {
          "no-magic-string-comparisons": noMagicStringComparisons,
        },
      },
    },
    settings: {
      "boundaries/include": [
        "apps/**/*.ts",
        "apps/**/*.tsx",
        "packages/**/*.ts",
        "scripts/**/*.ts",
        "drizzle.config.ts",
      ],
      "boundaries/files": [
        { pattern: "apps/api/index.ts", category: "api-entry" },
        { pattern: "apps/api/env.ts", category: "api-config" },
        {
          pattern: "apps/frontend/next.config.ts",
          category: "frontend-config",
        },
        { pattern: "drizzle.config.ts", category: "db-config" },
      ],
      "boundaries/elements": [
        { type: "api-test", pattern: "apps/api/test/**" },
        { type: "api-http", pattern: "apps/api/http/**" },
        { type: "api-application", pattern: "apps/api/application/**" },
        {
          type: "api-domain",
          pattern: "apps/api/domain/*/**",
          capture: ["context"],
        },
        { type: "api-infra", pattern: "apps/api/infra/**" },
        { type: "api-shared", pattern: "apps/api/shared/**" },
        { type: "frontend-test", pattern: "apps/frontend/test" },
        { type: "frontend-route", pattern: "apps/frontend/src/app" },
        {
          type: "frontend-feature",
          pattern: "apps/frontend/src/features/*",
          capture: ["feature"],
        },
        {
          type: "frontend-entity",
          pattern: "apps/frontend/src/entities/*",
          capture: ["entity"],
        },
        { type: "frontend-shared", pattern: "apps/frontend/src/shared" },
        { type: "shared-package", pattern: "packages/*/**" },
        { type: "repo-script", pattern: "scripts/**" },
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
          "ts-expect-error": true,
          "ts-check": true,
        },
      ],
      "no-param-reassign": ["error", { props: true }],
      "@typescript-eslint/prefer-readonly": "error",
      "no-restricted-properties": [
        "error",
        {
          object: "process",
          property: "env",
          message: "Read process.env only in the validated env module.",
        },
        {
          object: "Math",
          property: "random",
          message:
            "Inject a deterministic random generator instead of Math.random.",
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
        { max: 70, skipBlankLines: true, skipComments: true },
      ],
      complexity: ["error", 8],
      "max-depth": ["error", 3],
      "no-console": ["error", { allow: ["warn", "error", "info"] }],
      "boundaries/no-unknown-dependencies": "off",
      "boundaries/no-unknown-files": "error",
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            {
              from: { file: { categories: "api-entry" } },
              allow: {
                to: [
                  { file: { categories: "api-config" } },
                  {
                    element: {
                      type: [
                        "api-http",
                        "api-application",
                        "api-infra",
                        "api-shared",
                        "shared-package",
                      ],
                    },
                  },
                ],
              },
            },
            {
              from: { file: { categories: "api-config" } },
              allow: {
                to: { element: { type: ["api-shared", "shared-package"] } },
              },
            },
            {
              from: { element: { type: "api-http" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "api-http",
                      "api-application",
                      "api-shared",
                      "shared-package",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "api-application" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "api-application",
                      "api-domain",
                      "api-shared",
                      "shared-package",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "api-domain" } },
              allow: {
                to: [
                  {
                    element: {
                      type: "api-domain",
                      captured: { context: "{{from.context}}" },
                    },
                  },
                  { element: { type: ["api-shared", "shared-package"] } },
                ],
              },
            },
            {
              from: { element: { type: "api-infra" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "api-infra",
                      "api-application",
                      "api-domain",
                      "api-shared",
                      "shared-package",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "api-shared" } },
              allow: {
                to: { element: { type: ["api-shared", "shared-package"] } },
              },
            },
            {
              from: { element: { type: "api-test" } },
              allow: {
                to: [
                  { file: { categories: ["api-entry", "api-config"] } },
                  {
                    element: {
                      type: [
                        "api-http",
                        "api-application",
                        "api-domain",
                        "api-infra",
                        "api-shared",
                        "shared-package",
                        "api-test",
                      ],
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: "frontend-route" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "frontend-route",
                      "frontend-feature",
                      "frontend-entity",
                      "frontend-shared",
                      "shared-package",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "frontend-feature" } },
              allow: {
                to: [
                  {
                    element: {
                      type: "frontend-feature",
                      captured: { feature: "{{from.feature}}" },
                    },
                  },
                  {
                    element: {
                      type: [
                        "frontend-entity",
                        "frontend-shared",
                        "shared-package",
                      ],
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: "frontend-entity" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "frontend-entity",
                      "frontend-shared",
                      "shared-package",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "frontend-shared" } },
              allow: {
                to: {
                  element: { type: ["frontend-shared", "shared-package"] },
                },
              },
            },
            {
              from: { element: { type: "frontend-test" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "frontend-route",
                      "frontend-feature",
                      "frontend-entity",
                      "frontend-shared",
                      "shared-package",
                      "frontend-test",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "shared-package" } },
              allow: { to: { element: { type: "shared-package" } } },
            },
            {
              from: { element: { type: "repo-script" } },
              allow: {
                to: [
                  {
                    file: {
                      categories: [
                        "api-entry",
                        "api-config",
                        "frontend-config",
                        "db-config",
                      ],
                    },
                  },
                  {
                    element: {
                      type: [
                        "repo-script",
                        "shared-package",
                        "api-http",
                        "api-application",
                        "api-domain",
                        "api-infra",
                        "api-shared",
                        "frontend-route",
                        "frontend-feature",
                        "frontend-entity",
                        "frontend-shared",
                      ],
                    },
                  },
                ],
              },
            },
            {
              from: { file: { categories: "db-config" } },
              allow: {
                to: [
                  { file: { categories: "api-config" } },
                  { element: { type: ["api-infra", "shared-package"] } },
                ],
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/domain/**/routes.ts", "apps/api/domain/**/controller.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program",
          message:
            "HTTP routes and controllers belong in apps/api/http/, never inside apps/api/domain/.",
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
              group: ["**/apps/**"],
              message: "Shared packages must not import application code.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/domain/**/*.{ts,tsx,mts}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "**/infra/**",
                "@/infra/**",
                "~/infra/**",
                "drizzle-orm",
                "drizzle-orm/*",
              ],
              message:
                "API domain code must depend on abstractions, not infrastructure.",
            },
            {
              group: ["**/http/**", "@/http/**", "~/http/**"],
              message: "API domain code must not depend on HTTP transport.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "NewExpression[callee.name='Date']",
          message:
            "Inject a clock abstraction instead of instantiating Date in domain.",
        },
        {
          selector: "CallExpression[callee.name='Date']",
          message:
            "Inject a clock abstraction instead of calling Date in domain.",
        },
        {
          selector: "CallExpression[callee.name='fetch']",
          message: "Domain must not perform network I/O directly.",
        },
        {
          selector: "NewExpression[callee.name='WebSocket']",
          message: "Domain must not open sockets directly.",
        },
        {
          selector: "MemberExpression[object.name='Bun']",
          message: "Domain must not access Bun runtime directly.",
        },
        {
          selector: "MemberExpression[object.name='process']",
          message: "Domain must not access process directly.",
        },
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
    files: ["apps/api/**/*.{ts,tsx,mts}", "packages/**/*.ts"],
    ignores: ["**/*.test.ts", "**/*.spec.ts"],
    rules: { "local/no-magic-string-comparisons": "error" },
  },
  {
    files: ["apps/api/**/*.ts"],
    rules: {
      "no-console": "error",
      "@typescript-eslint/explicit-function-return-type": [
        "error",
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      "@typescript-eslint/explicit-module-boundary-types": "error",
      "@typescript-eslint/only-throw-error": "error",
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
    files: [
      "apps/api/env.ts",
      "apps/frontend/src/shared/env.ts",
      "scripts/**/*.ts",
      "drizzle.config.ts",
    ],
    rules: { "no-restricted-properties": "off" },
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
    files: ["**/*.{test,spec}.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.property.name='only'][callee.object.name=/^(it|describe|test)$/]",
          message: "Do not commit .only test focus modifiers.",
        },
      ],
    },
  },
  {
    files: [
      "apps/api/test/unit/**/*.{test,spec}.{ts,tsx}",
      "apps/api/domain/**/*.{test,spec}.{ts,tsx}",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/infra/**", "@/infra/**", "~/infra/**"],
              message: "Unit tests must not import infrastructure.",
            },
            {
              group: ["**/http/**", "@/http/**", "~/http/**"],
              message: "Unit tests must not import HTTP layer.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/api/application/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "../http/**",
                "../../http/**",
                "../../../http/**",
                "**/http/**",
                "@/http/**",
                "~/http/**",
              ],
              message: "Application code must not depend on HTTP transport.",
            },
            {
              group: [
                "../infra/**",
                "../../infra/**",
                "../../../infra/**",
                "**/infra/**",
                "@/infra/**",
                "~/infra/**",
              ],
              message:
                "Application code must depend on infrastructure ports only.",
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
              group: [
                "../infra/**",
                "../../infra/**",
                "../../../infra/**",
                "@/infra/**",
                "drizzle-orm",
                "drizzle-orm/*",
              ],
              message: "API HTTP cannot import infrastructure.",
            },
            {
              group: [
                "../domain/**",
                "../../domain/**",
                "../../../domain/**",
                "**/domain/**",
                "@/domain/**",
                "~/domain/**",
              ],
              message:
                "API HTTP must depend on application use cases, not domain implementation.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.mjs", "**/*.cjs", "**/*.js"],
    languageOptions: { globals: globals.node },
  },
  prettier,
  globalIgnores([
    "**/node_modules/**",
    ".agents/**",
    "**/.next/**",
    "**/dist/**",
    "**/build/**",
    "**/out/**",
    "**/next-env.d.ts",
    "**/bun.lock",
  ]),
]);
