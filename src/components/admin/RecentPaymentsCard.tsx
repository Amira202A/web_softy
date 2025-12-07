import { Link } from "@tanstack/react-router";
import { DollarSign, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Payment {
  id: string;
  userEmail: string;
  courseIds: string[];
  amount: number;
  status: string;
}

interface RecentPaymentsCardProps {
  payments: Payment[];
  isLoading: boolean;
  formatPrice: (amount: number) => string;
}

export function RecentPaymentsCard({
  payments,
  isLoading,
  formatPrice,
}: RecentPaymentsCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Recent Payments</CardTitle>
          <Link to="/admin/payments">
            <Button variant="ghost" size="sm">
              View All
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="h-10 w-10 mx-auto mb-2" />
            <p>No payments yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    payment.status === "success"
                      ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30"
                      : payment.status === "pending"
                        ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30"
                        : "bg-red-100 text-red-600 dark:bg-red-900/30"
                  }`}
                >
                  <DollarSign className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">
                    {payment.userEmail}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {payment.courseIds.length} course
                    {payment.courseIds.length > 1 ? "s" : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {formatPrice(payment.amount)}
                  </p>
                  <Badge
                    variant={
                      payment.status === "success"
                        ? "default"
                        : payment.status === "pending"
                          ? "secondary"
                          : "destructive"
                    }
                    className="text-xs"
                  >
                    {payment.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
