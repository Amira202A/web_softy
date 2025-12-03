import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Calendar,
  BookOpen,
} from "lucide-react";
import { useMemo } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { usePayments, useCourses, usePaymentStats } from "@/hooks";
import { formatPrice } from "@/utils/currency";
import { formatFirestoreDate } from "@/utils/date";
import type { Payment, Course, FirestoreTimestamp } from "@/types";

export const Route = createLazyFileRoute("/admin/revenue")({
  component: AdminRevenuePage,
});

// Helper to convert FirestoreTimestamp to Date
function toDate(timestamp: FirestoreTimestamp | undefined): Date | null {
  if (!timestamp) return null;
  if (timestamp instanceof Date) return timestamp;
  if (
    typeof timestamp === "object" &&
    "toDate" in timestamp &&
    typeof timestamp.toDate === "function"
  ) {
    return timestamp.toDate();
  }
  if (typeof timestamp === "object" && "seconds" in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  return null;
}

function AdminRevenuePage() {
  const { data: paymentsData, isLoading: paymentsLoading } = usePayments();
  const { data: coursesData, isLoading: coursesLoading } = useCourses();
  const { data: paymentStats, isLoading: statsLoading } = usePaymentStats();

  const isLoading = paymentsLoading || coursesLoading || statsLoading;
  const payments = useMemo(
    () => paymentsData?.payments || [],
    [paymentsData?.payments]
  );
  const courses = useMemo(
    () => coursesData?.courses || [],
    [coursesData?.courses]
  );

  // Calculate revenue stats
  const stats = useMemo(() => {
    const successfulPayments = payments.filter(
      (p: Payment) => p.status === "success"
    );
    const failedPayments = payments.filter(
      (p: Payment) => p.status === "failed"
    );
    const pendingPayments = payments.filter(
      (p: Payment) => p.status === "pending"
    );

    const totalRevenue = successfulPayments.reduce(
      (sum: number, p: Payment) => sum + p.amount,
      0
    );

    // Calculate this month's revenue
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyPayments = successfulPayments.filter((p: Payment) => {
      const date = toDate(p.completedAt) || toDate(p.createdAt);
      return date && date >= startOfMonth;
    });
    const monthlyRevenue = monthlyPayments.reduce(
      (sum: number, p: Payment) => sum + p.amount,
      0
    );

    // Calculate last month's revenue for comparison
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const lastMonthPayments = successfulPayments.filter((p: Payment) => {
      const date = toDate(p.completedAt) || toDate(p.createdAt);
      return date && date >= startOfLastMonth && date <= endOfLastMonth;
    });
    const lastMonthRevenue = lastMonthPayments.reduce(
      (sum: number, p: Payment) => sum + p.amount,
      0
    );

    const monthlyGrowth =
      lastMonthRevenue > 0
        ? Math.round(
            ((monthlyRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
          )
        : 0;

    return {
      totalRevenue,
      monthlyRevenue,
      monthlyGrowth,
      totalOrders: successfulPayments.length,
      pendingOrders: pendingPayments.length,
      failedOrders: failedPayments.length,
      avgOrderValue: paymentStats?.averageOrderValue || 0,
      successRate: paymentStats?.successRate || 0,
    };
  }, [payments, paymentStats]);

  // Revenue by course
  const revenueByCategory = useMemo(() => {
    const successfulPayments = payments.filter(
      (p: Payment) => p.status === "success"
    );
    const courseRevenue = new Map<string, number>();

    successfulPayments.forEach((payment: Payment) => {
      payment.courseIds.forEach((courseId) => {
        const course = courses.find((c: Course) => c.id === courseId);
        if (course) {
          const current = courseRevenue.get(courseId) || 0;
          // Estimate revenue share based on course price
          const share =
            course.price || payment.amount / payment.courseIds.length;
          courseRevenue.set(courseId, current + share);
        }
      });
    });

    // Sort by revenue and get top 5
    return Array.from(courseRevenue.entries())
      .map(([courseId, revenue]) => {
        const course = courses.find((c: Course) => c.id === courseId);
        return {
          id: courseId,
          title: course?.title || "Unknown Course",
          teacher: course?.teacherName || "Unknown",
          revenue,
          enrollments: course?.enrollmentCount || 0,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [payments, courses]);

  // Recent transactions
  const recentTransactions = useMemo(() => {
    return [...payments]
      .sort((a: Payment, b: Payment) => {
        const aDate = toDate(a.createdAt) || new Date(0);
        const bDate = toDate(b.createdAt) || new Date(0);
        return bDate.getTime() - aDate.getTime();
      })
      .slice(0, 10);
  }, [payments]);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6 p-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-16 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Revenue Overview
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your platform&apos;s financial performance
          </p>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {stats.totalOrders} orders
                  </p>
                </div>
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <DollarSign className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">This Month</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(stats.monthlyRevenue)}
                  </p>
                  <div
                    className={`flex items-center gap-1 text-sm ${
                      stats.monthlyGrowth >= 0
                        ? "text-emerald-600"
                        : "text-red-600"
                    }`}
                  >
                    {stats.monthlyGrowth >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>
                      {stats.monthlyGrowth >= 0 ? "+" : ""}
                      {stats.monthlyGrowth}%
                    </span>
                  </div>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Avg Order Value</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(stats.avgOrderValue)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {stats.successRate}% success rate
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <CreditCard className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Pending</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.pendingOrders}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {stats.failedOrders} failed
                  </p>
                </div>
                <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Earning Courses */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Top Earning Courses
                </CardTitle>
              </CardHeader>
              <CardContent>
                {revenueByCategory.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No revenue data yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {revenueByCategory.map((course, index) => (
                      <div
                        key={course.id}
                        className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                      >
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{course.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {course.teacher} • {course.enrollments} enrollments
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-emerald-600">
                            {formatPrice(course.revenue)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Transactions */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Recent Transactions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentTransactions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No transactions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentTransactions.map((payment: Payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {payment.userEmail}
                          </p>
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
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
