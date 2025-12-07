import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users, GraduationCap, DollarSign, ShoppingCart } from "lucide-react";
import { useMemo } from "react";
import { AdminLayout, MetricCard , Skeleton , Card, CardContent, UserDistributionCard, CourseOverviewCard, TopCoursesCard  } from "@/components";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { useUsers, useCourses, usePayments, usePaymentStats } from "@/hooks";
import { formatPrice } from "@/utils/currency";
import { toDate } from "@/utils";


export const Route = createLazyFileRoute("/admin/analytics/")({
  component: AdminAnalyticsPage,
});

function AdminAnalyticsPage() {
  const { data: usersData, isLoading: usersLoading } = useUsers();
  const { data: coursesData, isLoading: coursesLoading } = useCourses();
  const { data: paymentsData, isLoading: paymentsLoading } = usePayments();
  const { data: paymentStats, isLoading: statsLoading } = usePaymentStats();

  const isLoading =
    usersLoading || coursesLoading || paymentsLoading || statsLoading;

  const users = useMemo(() => usersData?.users || [], [usersData?.users]);
  const courses = useMemo(
    () => coursesData?.courses || [],
    [coursesData?.courses]
  );
  const payments = useMemo(
    () => paymentsData?.payments || [],
    [paymentsData?.payments]
  );

  const stats = useMemo(() => {
    const totalUsers = users.length;
    const studentCount = users.filter((u) => u.role === "student").length;
    const teacherCount = users.filter((u) => u.role === "teacher").length;

    const totalCourses = courses.length;
    const publishedCourses = courses.filter(
      (c) => c.status === "published"
    ).length;

    const totalEnrollments = courses.reduce(
      (sum, c) => sum + (c.enrollmentCount || 0),
      0
    );

    const successfulPayments = payments.filter(
      (p) => p.status === "success"
    );
    const totalRevenue = successfulPayments.reduce(
      (sum, p) => sum + p.amount,
      0
    );

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentUsers = users.filter((u) => {
      const createdAt = toDate(u.createdAt) || new Date(0);
      return createdAt >= thirtyDaysAgo;
    }).length;

    const recentPayments = successfulPayments.filter((p) => {
      const createdAt = toDate(p.createdAt) || new Date(0);
      return createdAt >= thirtyDaysAgo;
    });
    const recentRevenue = recentPayments.reduce(
      (sum, p) => sum + p.amount,
      0
    );

    return {
      totalUsers,
      studentCount,
      teacherCount,
      recentUsers,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      totalRevenue,
      recentRevenue,
      transactionCount: successfulPayments.length,
      avgOrderValue: paymentStats?.averageOrderValue || 0,
    };
  }, [users, courses, payments, paymentStats]);

  const topCourses = useMemo(() => {
    return [...courses]
      .filter((c) => c.status === "published")
      .sort(
        (a, b) =>
          (b.enrollmentCount || 0) - (a.enrollmentCount || 0)
      )
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        name: c.title,
        enrollments: c.enrollmentCount || 0,
        rating: c.ratingAvg || 0,
        price: c.price || 0,
      }));
  }, [courses]);

  const userDistribution = useMemo(() => {
    const total = users.length || 1;
    return [
      {
        role: "Students",
        count: stats.studentCount,
        percentage: Math.round((stats.studentCount / total) * 100),
        color: "bg-blue-500",
      },
      {
        role: "Teachers",
        count: stats.teacherCount,
        percentage: Math.round((stats.teacherCount / total) * 100),
        color: "bg-emerald-500",
      },
      {
        role: "Admins",
        count: users.filter((u) => u.role === "admin").length,
        percentage: Math.round(
          (users.filter((u) => u.role === "admin").length / total) * 100
        ),
        color: "bg-purple-500",
      },
    ];
  }, [users, stats.studentCount, stats.teacherCount]);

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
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
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Platform Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor platform performance and user engagement
          </p>
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <MetricCard
            label="Total Users"
            value={stats.totalUsers.toLocaleString()}
            subtitle={`+${stats.recentUsers} this month`}
            icon={Users}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100 dark:bg-blue-900/30"
          />
          <MetricCard
            label="Total Enrollments"
            value={stats.totalEnrollments.toLocaleString()}
            subtitle={`${stats.publishedCourses} active courses`}
            icon={GraduationCap}
            iconColor="text-emerald-600"
            iconBgColor="bg-emerald-100 dark:bg-emerald-900/30"
          />
          <MetricCard
            label="Total Revenue"
            value={formatPrice(stats.totalRevenue)}
            subtitle={`+${formatPrice(stats.recentRevenue)} this month`}
            icon={DollarSign}
            iconColor="text-purple-600"
            iconBgColor="bg-purple-100 dark:bg-purple-900/30"
          />
          <MetricCard
            label="Transactions"
            value={stats.transactionCount.toLocaleString()}
            subtitle={`Avg: ${formatPrice(stats.avgOrderValue)}`}
            icon={ShoppingCart}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100 dark:bg-amber-900/30"
          />
        </motion.div>

        <motion.div
          variants={staggerItem}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <UserDistributionCard distribution={userDistribution} />
          <CourseOverviewCard
            totalCourses={stats.totalCourses}
            publishedCourses={stats.publishedCourses}
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <TopCoursesCard courses={topCourses} />
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
