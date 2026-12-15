import { getHealth } from "../../application/health/get-health";
import type { Logger } from "../../application/ports/logger";
import { successResponse } from "../response-handler";
import { withRequestLogging, type HttpRequestHandler } from "../request-logger";

interface HealthRoute {
  method: "GET";
  path: "/health";
  handler: HttpRequestHandler;
}

export function createHealthRoute(logger: Logger): HealthRoute {
  return {
    method: "GET",
    path: "/health",
    handler: withRequestLogging(logger, () => successResponse(getHealth())),
  };
}
