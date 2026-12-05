export const routes = {
  health: {
    method: "GET",
    path: "/health",
    handler: (): Response =>
      Response.json({ status: "ok", service: "api" }),
  },
} as const;