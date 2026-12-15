import { expect, test } from "bun:test";
import { successResponse } from "../../../http/response-handler";

test("wraps successful payloads in the shared data envelope", async () => {
  const response = successResponse({ id: "user-1" });

  expect(response.status).toBe(200);
  const body: unknown = await response.json();

  expect(body).toEqual({
    data: { id: "user-1" },
  });
});
