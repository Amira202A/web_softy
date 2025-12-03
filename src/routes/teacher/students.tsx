import { createFileRoute } from "@tanstack/react-router";
import { requireTeacher } from "@/lib/routeGuards";

export const Route = createFileRoute("/teacher/students")({
  beforeLoad: requireTeacher,
});
