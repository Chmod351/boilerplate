import { env } from "./env";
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
  error(error) {
    console.error("[api:error]", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  },
});

console.info(`API listening on http://${server.hostname}:${server.port}`);