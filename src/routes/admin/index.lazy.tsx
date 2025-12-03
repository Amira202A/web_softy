import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  ChevronRight,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatWidget } from "@/components/ui/stat-widget";
import { useAuth } from "@/hooks/useAuth";
import { useUsers } from "@/hooks/useUser";
import { useCourses } from "@/hooks/useCourse";
import { usePayments, usePaymentStats } from "@/hooks/usePayment";
import { useAuditLogs } from "@/hooks/useAudit";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { formatFirestoreDate } from "@/utils/date";
import { formatPrice } from "@/utils/formatters";
import type { AuditLogEntry } from "@/types";

export const Route = createLazyFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const { user } = useAuth();
  const { data: usersData, isLoading: isLoadingUsers } = useUsers();
  const { data: coursesData, isLoading: isLoadingCourses } = useCourses();
  const { data: paymentsData, isLoading: isLoadingPayments } = usePayments();
  const { data: paymentStats } = usePaymentStats();
  const { data: auditData, isLoading: isLoadingAudit } = useAuditLogs({
    pageSize: 5,
  });

  const firstName = user?.displayName?.split(" ")[0] || "Admin";

  // Calculate stats from real data
  const totalUsers = usersData?.users?.length ?? 0;
  const totalCourses = coursesData?.courses?.length ?? 0;
  const pendingCourses =
    coursesData?.courses?.filter((c) => c.status === "draft").length ?? 0;
  const totalRevenue = paymentStats?.totalRevenue ?? 0;
  const recentPayments = paymentsData?.payments?.slice(0, 5) ?? [];
  const recentAuditLogs = auditData?.entries ?? [];

  // Get recent users for activity
  const recentUsers = usersData?.users?.slice(0, 5) ?? [];

  const getActivityIcon = (action: string) => {
    if (action.includes("create") || action.includes("register")) {
      return <CheckCircle className="h-4 w-4 text-emerald-500" />;
    }
    if (action.includes("delete") || action.includes("fail")) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    if (action.includes("update") || action.includes("flag")) {
      return <AlertTriangle className="h-4 w-4 text-amber-500" />;
    }
    return <CheckCircle className="h-4 w-4 text-blue-500" />;
  };

  const getActivityBadgeVariant = (
    action: string
  ): "default" | "destructive" | "outline" | "secondary" => {
    if (action.includes("delete") || action.includes("fail")) {
      return "destructive";
    }
    if (action.includes("flag") || action.includes("warning")) {
      return "secondary";
    }
    return "default";
  };

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Welcome Header */}
        <motion.div variants={staggerItem}>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            Welcome back, {firstName}! 🛡️
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's the overview of your platform today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Users"
              value={isLoadingUsers ? "..." : totalUsers.toLocaleString()}
              icon={Users}
              iconClassName="text-rose-600 bg-rose-100 dark:bg-rose-900/30"
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Courses"
              value={isLoadingCourses ? "..." : totalCourses.toLocaleString()}
              icon={BookOpen}
              iconClassName="text-blue-600 bg-blue-100 dark:bg-blue-900/30"
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Revenue"
              value={formatPrice(totalRevenue)}
              icon={DollarSign}
              iconClassName="text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30"
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Pending Courses"
              value={isLoadingCourses ? "..." : pendingCourses.toLocaleString()}
              icon={Clock}
              iconClassName="text-amber-600 bg-amber-100 dark:bg-amber-900/30"
            />
          </motion.div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Pending Actions */}
          <motion.div variants={staggerItem}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-amber-500" />
                    Pending Actions
                  </CardTitle>
                  <Badge variant="secondary">{pendingCourses}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingCourses ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : pendingCourses === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="h-10 w-10 mx-auto mb-2 text-emerald-500" />
                    <p>All caught up!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {coursesData?.courses
                      ?.filter((c) => c.status === "draft")
                      .slice(0, 5)
                      .map((course) => (
                        <div
                          key={course.id}
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                        >
                          <div className="p-2 rounded-full bg-amber-100 dark:bg-amber-900/30">
                            <BookOpen className="h-4 w-4 text-amber-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm line-clamp-1">
                              {course.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              by {course.teacherName || "Unknown"}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-xs shrink-0">
                            Draft
                          </Badge>
                        </div>
                      ))}
                    <Link to="/admin/courses">
                      <Button variant="ghost" size="sm" className="w-full mt-2">
                        View All
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={staggerItem}>
            <Card className="h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                  <Link to="/admin/audit-log">
                    <Button variant="ghost" size="sm">
                      View All
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingAudit ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div className="space-y-1 flex-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentAuditLogs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No recent activity</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentAuditLogs.map((log: AuditLogEntry) => (
                      <div key={log.id} className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {getActivityIcon(log.action)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">
                            {log.action}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {log.actorEmail || log.actorId} •{" "}
                            {formatFirestoreDate(log.timestamp, "Just now")}
                          </p>
                        </div>
                        <Badge
                          variant={getActivityBadgeVariant(log.action)}
                          className="text-xs shrink-0"
                        >
                          {log.targetType}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Payments */}
          <motion.div variants={staggerItem}>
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
                {isLoadingPayments ? (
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
                ) : recentPayments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="h-10 w-10 mx-auto mb-2" />
                    <p>No payments yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentPayments.map((payment) => (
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
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-rose-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link to="/admin/users">
                  <Button
                    variant="outline"
                    className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
                  >
                    <Users className="h-6 w-6" />
                    <span>Manage Users</span>
                  </Button>
                </Link>
                <Link to="/admin/courses">
                  <Button
                    variant="outline"
                    className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
                  >
                    <BookOpen className="h-6 w-6" />
                    <span>Manage Courses</span>
                  </Button>
                </Link>
                <Link to="/admin/payments">
                  <Button
                    variant="outline"
                    className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
                  >
                    <DollarSign className="h-6 w-6" />
                    <span>View Payments</span>
                  </Button>
                </Link>
                <Link to="/admin/analytics">
                  <Button
                    variant="outline"
                    className="w-full h-auto py-4 flex-col gap-2 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:hover:bg-rose-900/20 dark:hover:border-rose-800 transition-colors"
                  >
                    <TrendingUp className="h-6 w-6" />
                    <span>Analytics</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Users */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Recent Users</CardTitle>
                <Link to="/admin/users">
                  <Button variant="ghost" size="sm">
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingUsers ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-1 flex-1">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/4" />
                      </div>
                      <Skeleton className="h-6 w-16" />
                    </div>
                  ))}
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-10 w-10 mx-auto mb-2" />
                  <p>No users yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors"
                    >
                      <div className="h-10 w-10 rounded-full bg-linear-to-br from-rose-500 to-pink-500 flex items-center justify-center text-white font-medium">
                        {u.displayName?.[0]?.toUpperCase() ||
                          u.email?.[0]?.toUpperCase() ||
                          "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-1">
                          {u.displayName || "No name"}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {u.email}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className="capitalize text-foreground border-rose-200 dark:border-rose-800"
                      >
                        {u.role}
                      </Badge>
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
