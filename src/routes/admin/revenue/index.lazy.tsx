import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Calendar,
} from "lucide-react";
import { useMemo } from "react";
import {
  AdminLayout,
  Card,
  CardContent,
  Skeleton,
  RevenueStatsCard,
  RevenueTopCoursesCard,
  RecentTransactionsCard,
} from "@/components";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { usePayments, useCourses, usePaymentStats } from "@/hooks";
import { formatPrice } from "@/utils/currency";
import type { Payment, Course } from "@/types";
import { toDate } from "@/utils";

export const Route = createLazyFileRoute("/admin/revenue/")({
  component: AdminRevenuePage,
});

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
          const share =
            course.price || payment.amount / payment.courseIds.length;
          courseRevenue.set(courseId, current + share);
        }
      });
    });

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
          <RevenueStatsCard
            label="Total Revenue"
            value={formatPrice(stats.totalRevenue)}
            subtitle={`${stats.totalOrders} orders`}
            icon={DollarSign}
            iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
            iconColor="text-emerald-600"
          />

          <RevenueStatsCard
            label="This Month"
            value={formatPrice(stats.monthlyRevenue)}
            subtitle=""
            icon={Calendar}
            iconBgColor="bg-blue-100 dark:bg-blue-900/30"
            iconColor="text-blue-600"
            trend={{
              value: stats.monthlyGrowth,
              icon: stats.monthlyGrowth >= 0 ? TrendingUp : TrendingDown,
            }}
          />

          <RevenueStatsCard
            label="Avg Order Value"
            value={formatPrice(stats.avgOrderValue)}
            subtitle={`${stats.successRate}% success rate`}
            icon={CreditCard}
            iconBgColor="bg-purple-100 dark:bg-purple-900/30"
            iconColor="text-purple-600"
          />

          <RevenueStatsCard
            label="Pending"
            value={stats.pendingOrders.toString()}
            subtitle={`${stats.failedOrders} failed`}
            icon={TrendingUp}
            iconBgColor="bg-amber-100 dark:bg-amber-900/30"
            iconColor="text-amber-600"
          />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Earning Courses */}
          <motion.div variants={staggerItem}>
            <RevenueTopCoursesCard courses={revenueByCategory} />
          </motion.div>

          {/* Recent Transactions */}
          <motion.div variants={staggerItem}>
            <RecentTransactionsCard transactions={recentTransactions} />
          </motion.div>
        </div>
      </motion.div>
    </AdminLayout>
  );
}
