import type { ApiSuccessResponse } from "@boilerplate/shared";

export function successResponse(
  data: object,
  init: ResponseInit = {},
): Response {
  const body: ApiSuccessResponse<object> = { data };
  return Response.json(body, init);
}
