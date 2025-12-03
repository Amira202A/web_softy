import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/success")({
  component: () => import("./success.lazy").then((m) => m.default),
});
