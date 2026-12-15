import {
  API_ERROR_CODES,
  API_PROBLEM_MEDIA_TYPE,
  type ApiErrorCode,
  type ApiProblemDetails,
} from "../../../packages/shared/index";
import { ApplicationError } from "../application/errors/application-error";
import type { Logger } from "../application/ports/logger";

const HTTP_STATUS_BY_ERROR_CODE: Record<ApiErrorCode, number> = {
  [API_ERROR_CODES.BAD_REQUEST]: 400,
  [API_ERROR_CODES.UNAUTHORIZED]: 401,
  [API_ERROR_CODES.FORBIDDEN]: 403,
  [API_ERROR_CODES.NOT_FOUND]: 404,
  [API_ERROR_CODES.CONFLICT]: 409,
  [API_ERROR_CODES.INTERNAL_SERVER_ERROR]: 500,
};

const TITLE_BY_ERROR_CODE: Record<ApiErrorCode, string> = {
  [API_ERROR_CODES.BAD_REQUEST]: "Bad Request",
  [API_ERROR_CODES.UNAUTHORIZED]: "Unauthorized",
  [API_ERROR_CODES.FORBIDDEN]: "Forbidden",
  [API_ERROR_CODES.NOT_FOUND]: "Not Found",
  [API_ERROR_CODES.CONFLICT]: "Conflict",
  [API_ERROR_CODES.INTERNAL_SERVER_ERROR]: "Internal Server Error",
};

export function handleServerError(error: Error, logger: Logger): Response {
  const isApplicationError = error instanceof ApplicationError;
  const code = isApplicationError
    ? error.code
    : API_ERROR_CODES.INTERNAL_SERVER_ERROR;
  const status = HTTP_STATUS_BY_ERROR_CODE[code];
  const detail =
    isApplicationError && status < 500
      ? error.message
      : "An unexpected error occurred.";

  if (status >= 500) {
    logger.error(
      "API request failed",
      { errorCode: code, statusCode: status },
      error,
    );
  } else {
    logger.warn("API request rejected", {
      errorCode: code,
      statusCode: status,
    });
  }

  const problem: ApiProblemDetails = {
    type: "about:blank",
    title: TITLE_BY_ERROR_CODE[code],
    status,
    detail,
    code,
  };

  return Response.json(problem, {
    status,
    headers: { "content-type": API_PROBLEM_MEDIA_TYPE },
  });
}
