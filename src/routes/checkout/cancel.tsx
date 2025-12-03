import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/cancel")({
  component: () => import("./cancel.lazy").then((m) => m.default),
});
