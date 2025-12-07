import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard } from "lucide-react";
import { formatPrice } from "@/utils/currency";
import { formatFirestoreDate } from "@/utils/date";
import type { Payment } from "@/types";

interface RecentTransactionsCardProps {
  transactions: Payment[];
}

export function RecentTransactionsCard({
  transactions,
}: RecentTransactionsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{payment.userEmail}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFirestoreDate(payment.createdAt)} •{" "}
                    {payment.courseIds.length} course(s)
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold ${
                      payment.status === "success"
                        ? "text-emerald-600"
                        : payment.status === "failed"
                          ? "text-red-600"
                          : "text-amber-600"
                    }`}
                  >
                    {formatPrice(payment.amount)}
                  </p>
                  <p
                    className={`text-xs ${
                      payment.status === "success"
                        ? "text-emerald-600"
                        : payment.status === "failed"
                          ? "text-red-600"
                          : "text-amber-600"
                    }`}
                  >
                    {payment.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
