import { expect, test } from "bun:test";
import {
  API_ERROR_CODES,
  API_PROBLEM_MEDIA_TYPE,
  apiProblemDetailsSchema,
} from "../../../../../packages/shared/index";
import { ApplicationError } from "../../../application/errors/application-error";
import type { Logger } from "../../../application/ports/logger";
import { handleServerError } from "../../../http/error-handler";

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

test("maps application errors to RFC 9457 problem details", async () => {
  const response = handleServerError(
    new ApplicationError(API_ERROR_CODES.NOT_FOUND, "User not found"),
    logger,
  );

  expect(response.status).toBe(404);
  expect(response.headers.get("content-type")).toBe(API_PROBLEM_MEDIA_TYPE);
  const body: unknown = await response.json();

  expect(body).toEqual({
    type: "about:blank",
    title: "Not Found",
    status: 404,
    detail: "User not found",
    code: API_ERROR_CODES.NOT_FOUND,
  });
  expect(loggedMessages).toContain("API request rejected");
});

test("does not expose unexpected internal error messages", async () => {
  const response = handleServerError(
    new Error("database credentials must not leak"),
    logger,
  );
  const body = apiProblemDetailsSchema.parse(await response.json());

  expect(response.status).toBe(500);
  expect(body.detail).toBe("An unexpected error occurred.");
  expect(body.detail).not.toContain("database credentials");
});

test("does not expose messages from application-level 500 errors", async () => {
  const response = handleServerError(
    new ApplicationError(
      API_ERROR_CODES.INTERNAL_SERVER_ERROR,
      "private infrastructure detail",
    ),
    logger,
  );
  const body = apiProblemDetailsSchema.parse(await response.json());

  expect(response.status).toBe(500);
  expect(body.detail).toBe("An unexpected error occurred.");
});
