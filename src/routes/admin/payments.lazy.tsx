import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Search,
  Download,
  DollarSign,
  TrendingUp,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { formatPrice } from "@/utils/currency";
import { usePayments, usePaymentStats, useRetryPayment } from "@/hooks";
import { useToast } from "@/components/ui/toast";
import type { PaymentStatus } from "@/types";

export const Route = createLazyFileRoute("/admin/payments")({
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | "all">(
    "all"
  );
  const [dateRange, setDateRange] = useState<
    "all" | "today" | "week" | "month"
  >("all");

  // Fetch payments from Firebase
  const { data: paymentsData, isLoading } = usePayments();
  const { data: statsData, isLoading: isLoadingStats } = usePaymentStats();
  const retryPaymentMutation = useRetryPayment();
  const { success, error } = useToast();

  const payments = paymentsData?.payments ?? [];

  // Filter payments
  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch =
        (payment.userId?.toLowerCase() ?? "").includes(
          searchQuery.toLowerCase()
        ) || payment.id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || payment.status === statusFilter;

      if (dateRange === "all") return matchesSearch && matchesStatus;

      const now = new Date();
      const paymentDate =
        payment.createdAt instanceof Date
          ? payment.createdAt
          : typeof payment.createdAt === "object" &&
              "toDate" in payment.createdAt
            ? (payment.createdAt as { toDate: () => Date }).toDate()
            : new Date();

      if (dateRange === "today") {
        return (
          matchesSearch &&
          matchesStatus &&
          paymentDate.toDateString() === now.toDateString()
        );
      }
      if (dateRange === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return matchesSearch && matchesStatus && paymentDate >= weekAgo;
      }
      if (dateRange === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        return matchesSearch && matchesStatus && paymentDate >= monthAgo;
      }
      return matchesSearch && matchesStatus;
    });
  }, [payments, searchQuery, statusFilter, dateRange]);

  // Calculate pending amount from payments
  const pendingAmount = useMemo(() => {
    return payments
      .filter((p) => p.status === "pending")
      .reduce((sum, p) => sum + p.amount, 0);
  }, [payments]);

  // Calculate stats
  const stats = useMemo(() => {
    if (statsData) {
      return {
        totalRevenue: statsData.totalRevenue ?? 0,
        pendingAmount,
        totalTransactions: statsData.transactionCount ?? 0,
        successRate: statsData.successRate ?? 0,
      };
    }
    // Fallback calculation from payments
    const successPayments = payments.filter((p) => p.status === "success");
    return {
      totalRevenue: successPayments.reduce((sum, p) => sum + p.amount, 0),
      pendingAmount,
      totalTransactions: payments.length,
      successRate:
        payments.length > 0
          ? Math.round((successPayments.length / payments.length) * 100)
          : 0,
    };
  }, [statsData, payments, pendingAmount]);

  const handleRetryPayment = async (paymentId: string) => {
    try {
      await retryPaymentMutation.mutateAsync(paymentId);
      success("Payment retry initiated");
    } catch {
      error("Failed to retry payment");
    }
  };

  const formatDate = (date: Date | { toDate: () => Date } | undefined) => {
    if (!date) return "-";
    const d = date instanceof Date ? date : date.toDate();
    return d.toLocaleDateString("fr-TN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "success":
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            Success
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-100 text-amber-700">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "failed":
        return (
          <Badge className="bg-red-100 text-red-700">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Payment Management
            </h1>
            <p className="text-gray-600">
              Track and manage all platform transactions
            </p>
          </div>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  {isLoadingStats ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">
                      {formatPrice(stats.totalRevenue)}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  {isLoadingStats ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">
                      {formatPrice(stats.pendingAmount)}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  {isLoadingStats ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.totalTransactions}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">Transactions</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  {isLoadingStats ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.successRate}%
                    </p>
                  )}
                  <p className="text-sm text-gray-500">Success Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={staggerItem} className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by order ID or user..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PaymentStatus | "all")
            }
            className="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Status</option>
            <option value="success">Success</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as typeof dateRange)}
            className="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </motion.div>

        {/* Payments Table */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  ))}
                </div>
              ) : filteredPayments.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No payments found
                  </h3>
                  <p>
                    {searchQuery ||
                    statusFilter !== "all" ||
                    dateRange !== "all"
                      ? "Try adjusting your filters"
                      : "No payments have been made yet"}
                  </p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        ID
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        User
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Amount
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Status
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Date
                      </th>
                      <th className="p-4 text-left text-sm font-medium text-gray-500">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-4">
                          <span className="font-mono text-sm text-gray-900">
                            {payment.id.slice(0, 8)}...
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-sm text-gray-600">
                            {payment.userId.slice(0, 12)}...
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="font-medium text-gray-900">
                            {formatPrice(payment.amount)}
                          </span>
                        </td>
                        <td className="p-4">
                          {getStatusBadge(payment.status)}
                        </td>
                        <td className="p-4 text-sm text-gray-500">
                          {formatDate(
                            payment.createdAt as Date | { toDate: () => Date }
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                            {payment.status === "failed" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRetryPayment(payment.id)}
                                disabled={retryPaymentMutation.isPending}
                              >
                                {retryPaymentMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <RefreshCw className="h-4 w-4" />
                                )}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
