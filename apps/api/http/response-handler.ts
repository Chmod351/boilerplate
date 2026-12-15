import type { ApiSuccessResponse } from "@boilerplate/shared";

export function successResponse<T>(data: T, init: ResponseInit = {}): Response {
  const body: ApiSuccessResponse<T> = { data };
  return Response.json(body, init);
}
