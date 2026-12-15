import type { Logger } from "../application/ports/logger";
import { createHealthRoute } from "./health/routes";
import type { HttpRequestHandler } from "./request-logger";

type ApiRouteMap = Record<string, Record<string, HttpRequestHandler>>;

export function createRoutes(logger: Logger): ApiRouteMap {
  const health = createHealthRoute(logger);
  return {
    [health.path]: {
      [health.method]: health.handler,
    },
  };
}
