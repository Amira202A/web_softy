import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout")({
  component: () => import("./checkout.lazy").then((m) => m.default),
});
