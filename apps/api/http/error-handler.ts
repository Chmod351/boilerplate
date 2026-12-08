export function handleServerError(error: Error): Response {
  console.error("[api:error]", error);
  return Response.json({ error: "Internal Server Error" }, { status: 500 });
}
