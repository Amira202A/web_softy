import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/lib/routeGuards";

export const Route = createFileRoute("/admin/system")({
  beforeLoad: requireAdmin,
});
