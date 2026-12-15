import type { ApiSuccessResponse } from "../../../packages/shared";

export function successResponse(
  data: object,
  init: ResponseInit = {},
): Response {
  const body: ApiSuccessResponse<object> = { data };
  return Response.json(body, init);
}
