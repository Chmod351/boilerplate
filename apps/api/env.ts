import { z } from "zod";
import { RUNTIME_ENVIRONMENT } from "./shared/constants/runtime-environment";

const environmentSchema = z.object({
  NODE_ENV: z
    .enum([
      RUNTIME_ENVIRONMENT.DEVELOPMENT,
      RUNTIME_ENVIRONMENT.TEST,
      RUNTIME_ENVIRONMENT.PRODUCTION,
    ])
    .default(RUNTIME_ENVIRONMENT.DEVELOPMENT),
  API_HOST: z.string().trim().min(1).default("0.0.0.0"),
  API_PORT: z.coerce.number().int().min(1).max(65_535).default(8080),
  ALLOW_CONFIG_GUARD: z.enum(["0", "1"]).default("0"),
});

export const env = environmentSchema.parse(Bun.env);
