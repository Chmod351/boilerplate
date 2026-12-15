import { describe, expect, test } from "bun:test";
import type { Logger } from "../../application/ports/logger";
import { createHealthRoute } from "../../http/health/routes";

const loggedMessages: string[] = [];
const logger: Logger = {
  info: (message) => {
    loggedMessages.push(message);
  },
  warn: (message) => {
    loggedMessages.push(message);
  },
  error: (message) => {
    loggedMessages.push(message);
  },
};

describe("health response contract", () => {
  test("returns the standard envelope and logs the request", async () => {
    const route = createHealthRoute(logger);
    const response = await route.handler(
      new Request("http://localhost/health"),
    );
    const body: unknown = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      data: { status: "ok", service: "api" },
    });
    expect(loggedMessages).toContain("HTTP request completed");
  });
});
