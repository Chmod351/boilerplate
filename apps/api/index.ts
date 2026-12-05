import { env } from "./env";
import { handleServerError } from "./http/error-handler";
import { routes } from "./http/router";

const server = Bun.serve({
  hostname: env.API_HOST,
  port: env.API_PORT,
  development: env.NODE_ENV === "development",
  routes: {
    [routes.health.path]: {
      [routes.health.method]: routes.health.handler,
    },
  },
  error: handleServerError,
});

console.info("API listening", {
  hostname: server.hostname ?? env.API_HOST,
  port: server.port ?? env.API_PORT,
});
