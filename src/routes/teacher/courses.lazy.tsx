import { createLazyFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/teacher/courses")({
  component: TeacherCoursesLayout,
});

function TeacherCoursesLayout() {
  return <Outlet />;
}
