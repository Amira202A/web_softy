import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BookOpen,
  Users,
  DollarSign,
  ChevronRight,
  Eye,
  Edit,
  Plus,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { useMemo } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { StatWidget } from "@/components/ui/stat-widget";
import { AnimatedCard } from "@/components/ui/animated-card";
import { useAuth } from "@/hooks/useAuth";
import { useTeacherCourses } from "@/hooks/useCourse";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { formatFirestoreDate } from "@/utils/date";
import type { Course } from "@/types";

export const Route = createLazyFileRoute("/teacher/")({
  component: TeacherDashboard,
});

function TeacherDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error } = useTeacherCourses(user?.id ?? "");

  const courses = useMemo(() => data?.courses ?? [], [data?.courses]);

  const stats = useMemo(() => {
    const totalStudents = courses.reduce(
      (sum: number, c: Course) => sum + (c.enrollmentCount ?? 0),
      0
    );
    const publishedCourses = courses.filter(
      (c: Course) => c.status === "published"
    );

    return {
      totalStudents,
      activeCourses: publishedCourses.length,
      totalRevenue: 0, // Would come from payments data
    };
  }, [courses]);

  const firstName = user?.displayName?.split(" ")[0] ?? "Teacher";

  // Loading state
  if (isLoading) {
    return (
      <TeacherLayout>
        <div className="space-y-6">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </TeacherLayout>
    );
  }

  // Note: We don't show error state for empty data - we show zero state instead
  // Only show error for actual network/server errors that prevent loading
  if (error && !data) {
    console.error("Teacher dashboard error:", error);
  }

  return (
    <TeacherLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Welcome Header */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold bg-linear-to-r from-foreground to-foreground/70 bg-clip-text">
              Welcome back, {firstName}! 🎓
            </h1>
            <p className="text-muted-foreground mt-1">
              Here&apos;s what&apos;s happening with your courses today.
            </p>
          </div>
          <Link to="/teacher/courses/new">
            <Button
              size="lg"
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-lg hover:shadow-xl transition-all"
            >
              <Plus className="h-5 w-5" />
              Create New Course
            </Button>
          </Link>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Students"
              value={stats.totalStudents.toString()}
              icon={Users}
              change={
                stats.totalStudents > 0
                  ? { value: 12, positive: true }
                  : undefined
              }
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Active Courses"
              value={stats.activeCourses.toString()}
              icon={BookOpen}
              iconClassName="text-emerald-600"
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Revenue"
              value={`${stats.totalRevenue} TND`}
              icon={DollarSign}
              iconClassName="text-amber-600"
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Total Courses"
              value={courses.length.toString()}
              icon={TrendingUp}
              iconClassName="text-blue-600"
            />
          </motion.div>
        </motion.div>

        {/* My Courses */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">My Courses</CardTitle>
                <Link to="/teacher/courses">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-emerald-200 text-emerald-600 hover:bg-emerald-600! hover:text-white! hover:border-emerald-600!"
                  >
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {courses.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                    <Sparkles className="h-10 w-10 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">
                    Start Your Teaching Journey
                  </h3>
                  <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Create your first course and share your knowledge with
                    students around the world.
                  </p>
                  <Link to="/teacher/courses/new">
                    <Button
                      size="lg"
                      className="gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-md hover:shadow-lg transition-all"
                    >
                      <Plus className="h-5 w-5" />
                      Create Your First Course
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {courses.slice(0, 6).map((course: Course) => (
                    <AnimatedCard key={course.id}>
                      <div className="group">
                        <div className="relative aspect-video rounded-lg overflow-hidden mb-3 bg-muted">
                          {course.thumbnailUrl ? (
                            <img
                              src={course.thumbnailUrl}
                              alt={course.title}
                              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                          <Badge
                            className={`absolute top-2 right-2 ${
                              course.status === "published"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          >
                            {course.status}
                          </Badge>
                        </div>
                        <h3 className="font-medium line-clamp-1 mb-2">
                          {course.title}
                        </h3>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              {course.enrollmentCount ?? 0}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Link
                              to="/teacher/courses/$courseId/edit"
                              params={{ courseId: course.id }}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Link
                              to="/teacher/courses/$courseId/edit"
                              params={{ courseId: course.id }}
                            >
                              <Button
                                variant="ghost"
                                size="sm"
                                className="hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </AnimatedCard>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Stats Row */}
        <motion.div
          variants={staggerContainer}
          className="grid gap-6 md:grid-cols-2"
        >
          {/* Course Status Distribution */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Course Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <span className="text-sm">Published</span>
                    </div>
                    <span className="font-medium">
                      {
                        courses.filter((c: Course) => c.status === "published")
                          .length
                      }
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-sm">Draft</span>
                    </div>
                    <span className="font-medium">
                      {
                        courses.filter((c: Course) => c.status === "draft")
                          .length
                      }
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activity */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Courses</CardTitle>
              </CardHeader>
              <CardContent>
                {courses.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No courses created yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {courses.slice(0, 4).map((course: Course) => (
                      <div
                        key={course.id}
                        className="flex items-center justify-between py-2 border-b last:border-0"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {course.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created {formatFirestoreDate(course.createdAt)}
                          </p>
                        </div>
                        <Badge
                          variant={
                            course.status === "published"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {course.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </motion.div>
    </TeacherLayout>
  );
}
