import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users, BookOpen, DollarSign, Clock } from "lucide-react";
import {
  AdminLayout,
  StatWidget,
  PendingActionsCard,
  RecentActivityCard,
  RecentPaymentsCard,
  QuickActionsCard,
  RecentUsersCard,
} from "@/components";
import { useAuth } from "@/hooks/useAuth";
import { useUsers } from "@/hooks/useUser";
import { useCourses } from "@/hooks/useCourse";
import { usePayments, usePaymentStats } from "@/hooks/usePayment";
import { useAuditLogs } from "@/hooks/useAudit";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { formatFirestoreDate } from "@/utils/date";
import { formatPrice } from "@/utils/formatters";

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

  const totalUsers = usersData?.users?.length ?? 0;
  const totalCourses = coursesData?.courses?.length ?? 0;
  const pendingCourses =
    coursesData?.courses?.filter((c) => c.status === "draft").length ?? 0;
  const totalRevenue = paymentStats?.totalRevenue ?? 0;
  const recentPayments = paymentsData?.payments?.slice(0, 5) ?? [];
  const recentAuditLogs = auditData?.entries ?? [];
  const recentUsers = usersData?.users?.slice(0, 5) ?? [];
  const pendingCoursesData =
    coursesData?.courses?.filter((c) => c.status === "draft") ?? [];

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        <motion.div variants={staggerItem}>
          <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
            Welcome back, {firstName}! 🛡️
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's the overview of your platform today.
          </p>
        </motion.div>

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

        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div variants={staggerItem}>
            <PendingActionsCard
              courses={pendingCoursesData}
              pendingCount={pendingCourses}
              isLoading={isLoadingCourses}
            />
          </motion.div>

          <motion.div variants={staggerItem}>
            <RecentActivityCard
              activities={recentAuditLogs}
              isLoading={isLoadingAudit}
              formatDate={formatFirestoreDate}
            />
          </motion.div>

          <motion.div variants={staggerItem}>
            <RecentPaymentsCard
              payments={recentPayments}
              isLoading={isLoadingPayments}
              formatPrice={formatPrice}
            />
          </motion.div>
        </div>

        <motion.div variants={staggerItem}>
          <QuickActionsCard />
        </motion.div>

        <motion.div variants={staggerItem}>
          <RecentUsersCard users={recentUsers} isLoading={isLoadingUsers} />
        </motion.div>
      </motion.div>
    </AdminLayout>
  );
}
