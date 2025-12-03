import { createFileRoute } from "@tanstack/react-router";
import { requireTeacher } from "@/lib/routeGuards";

export const Route = createFileRoute("/teacher/courses/$courseId/edit")({
  beforeLoad: requireTeacher,
});
