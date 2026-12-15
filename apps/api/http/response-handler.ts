import type { ApiSuccessResponse } from "../../../packages/shared/index";

export function successResponse(
  data: object,
  init: ResponseInit = {},
): Response {
  const body: ApiSuccessResponse<object> = { data };
  return Response.json(body, init);
}
