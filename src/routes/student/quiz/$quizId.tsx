import { createFileRoute } from "@tanstack/react-router";
import { requireStudent } from "@/lib/routeGuards";

export const Route = createFileRoute("/student/quiz/$quizId")({
  beforeLoad: requireStudent,
});
