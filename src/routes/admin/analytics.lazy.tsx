import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BarChart3,
  Users,
  BookOpen,
  TrendingUp,
  ShoppingCart,
  GraduationCap,
  DollarSign,
} from "lucide-react";
import { useMemo } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { useUsers, useCourses, usePayments, usePaymentStats } from "@/hooks";
import { formatPrice } from "@/utils/currency";
import type { Course, Payment, User, FirestoreTimestamp } from "@/types";

export const Route = createLazyFileRoute("/admin/analytics")({
  component: AdminAnalyticsPage,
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

  // Calculate stats
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const studentCount = users.filter((u: User) => u.role === "student").length;
    const teacherCount = users.filter((u: User) => u.role === "teacher").length;

    const totalCourses = courses.length;
    const publishedCourses = courses.filter(
      (c: Course) => c.status === "published"
    ).length;

    const totalEnrollments = courses.reduce(
      (sum: number, c: Course) => sum + (c.enrollmentCount || 0),
      0
    );

    const successfulPayments = payments.filter(
      (p: Payment) => p.status === "success"
    );
    const totalRevenue = successfulPayments.reduce(
      (sum: number, p: Payment) => sum + p.amount,
      0
    );

    // Recent users (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentUsers = users.filter((u: User) => {
      const createdAt = toDate(u.createdAt) || new Date(0);
      return createdAt >= thirtyDaysAgo;
    }).length;

    // Recent payments (last 30 days)
    const recentPayments = successfulPayments.filter((p: Payment) => {
      const createdAt = toDate(p.createdAt) || new Date(0);
      return createdAt >= thirtyDaysAgo;
    });
    const recentRevenue = recentPayments.reduce(
      (sum: number, p: Payment) => sum + p.amount,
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

  // Top courses by enrollment
  const topCourses = useMemo(() => {
    return [...courses]
      .filter((c: Course) => c.status === "published")
      .sort(
        (a: Course, b: Course) =>
          (b.enrollmentCount || 0) - (a.enrollmentCount || 0)
      )
      .slice(0, 5)
      .map((c: Course) => ({
        id: c.id,
        name: c.title,
        enrollments: c.enrollmentCount || 0,
        rating: c.ratingAvg || 0,
        price: c.price || 0,
      }));
  }, [courses]);

  // User distribution by role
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
        count: users.filter((u: User) => u.role === "admin").length,
        percentage: Math.round(
          (users.filter((u: User) => u.role === "admin").length / total) * 100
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
        {/* Header */}
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Platform Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor platform performance and user engagement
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
                  <p className="text-sm text-gray-500">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.totalUsers.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    +{stats.recentUsers} this month
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Enrollments</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.totalEnrollments.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {stats.publishedCourses} active courses
                  </p>
                </div>
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <GraduationCap className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total Revenue</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    +{formatPrice(stats.recentRevenue)} this month
                  </p>
                </div>
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Transactions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stats.transactionCount.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Avg: {formatPrice(stats.avgOrderValue)}
                  </p>
                </div>
                <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <ShoppingCart className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Secondary Stats */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* User Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {userDistribution.map((item) => (
                <div key={item.role} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>{item.role}</span>
                    <span className="font-medium">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Course Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Course Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-3xl font-bold">{stats.totalCourses}</p>
                  <p className="text-sm text-muted-foreground">Total Courses</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-3xl font-bold">{stats.publishedCourses}</p>
                  <p className="text-sm text-muted-foreground">Published</p>
                </div>
              </div>
              <div className="pt-2">
                <div className="flex justify-between text-sm mb-2">
                  <span>Published Rate</span>
                  <span className="font-medium">
                    {stats.totalCourses > 0
                      ? Math.round(
                          (stats.publishedCourses / stats.totalCourses) * 100
                        )
                      : 0}
                    %
                  </span>
                </div>
                <Progress
                  value={
                    stats.totalCourses > 0
                      ? (stats.publishedCourses / stats.totalCourses) * 100
                      : 0
                  }
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Top Courses */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top Courses by Enrollment
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topCourses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No published courses yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {topCourses.map((course, index) => (
                    <div
                      key={course.id}
                      className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                    >
                      <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center font-semibold text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{course.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatPrice(course.price)} •{" "}
                          {course.rating > 0
                            ? `${course.rating.toFixed(1)} ★`
                            : "No ratings"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{course.enrollments}</p>
                        <p className="text-xs text-muted-foreground">
                          enrollments
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
