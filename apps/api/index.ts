import { env } from "./env";
import { RUNTIME_ENVIRONMENT } from "./shared/constants/runtime-environment";
import { createRoutes } from "./http/router";
import { handleServerError } from "./http/error-handler";
import { createLogger } from "./infra/logger";

const logger = createLogger(env.NODE_ENV);
const server = Bun.serve({
  hostname: env.API_HOST,
  port: env.API_PORT,
  development: env.NODE_ENV === RUNTIME_ENVIRONMENT.DEVELOPMENT,
  routes: createRoutes(logger),
  error: (error) => handleServerError(error, logger),
});

logger.info("API listening", {
  hostname: server.hostname ?? env.API_HOST,
  port: server.port ?? env.API_PORT,
});
