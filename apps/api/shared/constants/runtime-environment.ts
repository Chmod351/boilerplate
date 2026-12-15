export const RUNTIME_ENVIRONMENT = {
  DEVELOPMENT: "development",
  TEST: "test",
  PRODUCTION: "production",
} as const;

export type RuntimeEnvironment =
  (typeof RUNTIME_ENVIRONMENT)[keyof typeof RUNTIME_ENVIRONMENT];
