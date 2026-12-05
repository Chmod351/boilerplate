import { describe, expect, test } from "bun:test";
import { routes } from "../../http/router";

describe("health response contract", () => {
  test("returns the stable health payload", async () => {
    const response = routes.health.handler();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", service: "api" });
  });
});
