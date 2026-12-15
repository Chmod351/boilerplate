import type { Logger } from "../application/ports/logger";

export type HttpRequestHandler = (
  request: Request,
) => Response | Promise<Response>;

export function withRequestLogging(
  logger: Logger,
  handler: HttpRequestHandler,
): HttpRequestHandler {
  return async (request: Request): Promise<Response> => {
    const startedAt = performance.now();
    const response = await handler(request);
    logger.info("HTTP request completed", {
      method: request.method,
      path: new URL(request.url).pathname,
      statusCode: response.status,
      durationMs: Math.round(performance.now() - startedAt),
    });
    return response;
  };
}
