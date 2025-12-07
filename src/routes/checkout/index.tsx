import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/")({
  component: () => import("./index.lazy").then((m) => m.default),
});
