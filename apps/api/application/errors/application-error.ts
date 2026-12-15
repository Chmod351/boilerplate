import type { ApiErrorCode } from "../../../../packages/shared/index";

export class ApplicationError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string, cause?: Error) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApplicationError";
    this.code = code;
  }
}
