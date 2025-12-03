import { createFileRoute } from "@tanstack/react-router";

type SignupSearch = {
  role?: "student" | "teacher" | undefined;
};

export const Route = createFileRoute("/signup")({
  validateSearch: (search: Record<string, unknown>): SignupSearch => {
    return {
      role:
        search.role === "student" || search.role === "teacher"
          ? search.role
          : undefined,
    };
  },
});
