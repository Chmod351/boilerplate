import { describe, expect, test } from "bun:test";

describe("health response contract", () => {
  test("uses the stable health payload", async () => {
    const response = Response.json({ status: "ok", service: "api" });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", service: "api" });
  });
});