import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/lib/routeGuards";

export const Route = createFileRoute("/admin/courses/")({
  beforeLoad: requireAdmin,
});
