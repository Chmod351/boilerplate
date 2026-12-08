export type StatusBadgeState = "ready" | "loading" | "error";

export function getStatusBadgeLabel(status: StatusBadgeState): string {
  switch (status) {
    case "ready":
      return "Ready";
    case "loading":
      return "Loading";
    case "error":
      return "Something went wrong";
  }
}

export function StatusBadge({
  status,
}: Readonly<{ status: StatusBadgeState }>) {
  return (
    <span role="status" data-status={status}>
      {getStatusBadgeLabel(status)}
    </span>
  );
}
