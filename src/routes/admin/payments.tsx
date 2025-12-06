import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/lib/routeGuards";
export function usePayments(options?: PaymentListOptions & { teacherId?: string }) {
  return useQuery({
    queryKey: paymentKeys.list(options),
    queryFn: () => listPayments(options),
  });
}

export const Route = createFileRoute("/admin/payments")({
  beforeLoad: requireAdmin,
});
