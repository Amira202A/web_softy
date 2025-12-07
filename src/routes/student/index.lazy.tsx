import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  BookOpen,
  Clock,
  Trophy,
  TrendingUp,
  Play,
  ChevronRight,
} from "lucide-react";
import { StudentLayout } from "@/components/layouts/StudentLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StatWidget } from "@/components/ui/stat-widget";
import { AnimatedCard } from "@/components/ui/animated-card";
import { useAuth } from "@/hooks/useAuth";
import { useEnrolledCourses } from "@/hooks/useCourse";
import { useUserQuizResults } from "@/hooks/useQuiz";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { formatRelativeDate } from "@/utils/date";
import type { FirestoreTimestamp } from "@/types";

export const Route = createLazyFileRoute("/student/")({
  component: StudentDashboard,
});

// Helper to convert FirestoreTimestamp to Date
function toDate(timestamp: FirestoreTimestamp | Date | undefined): Date {
  if (!timestamp) return new Date();
  if (timestamp instanceof Date) return timestamp;
  if ("toDate" in timestamp && typeof timestamp.toDate === "function") {
    return timestamp.toDate();
  }
  if ("seconds" in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  return new Date();
}

function StudentDashboard() {
  const { user } = useAuth();
  const {
    data: enrolledCourses,
    isLoading: isLoadingCourses,
    isError: isErrorCourses,
    error: errorCourses,
  } = useEnrolledCourses(user?.id);
  const { data: quizResults } = useUserQuizResults(user?.id);

  if (isErrorCourses) {
    return <div>Error loading courses: {errorCourses?.message}</div>;
  }

  const firstName = user?.displayName?.split(" ")[0] || "Student";
  // Calculate stats from real data
  const totalCourses = enrolledCourses?.length ?? 0;
  const completedCourses =
    enrolledCourses?.filter((c) => c.progress?.percentComplete === 100)
      .length ?? 0;
  const avgProgress =
    totalCourses > 0
      ? Math.round(
          (enrolledCourses?.reduce(
            (sum, c) => sum + (c.progress?.percentComplete ?? 0),
            0
          ) ?? 0) / totalCourses
        )
      : 0;
  const avgQuizScore =
    quizResults && quizResults.length > 0
      ? Math.round(
          quizResults.reduce((sum, r) => sum + r.percentageScore, 0) /
            quizResults.length
        )
      : 0;

  // Get top 3 courses for continue learning
  const recentCourses = enrolledCourses?.slice(0, 3) ?? [];

  return (
    <StudentLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Welcome Header */}
        <motion.div variants={staggerItem}>
          <h1 className="text-2xl lg:text-3xl font-bold">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Continue your learning journey where you left off.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          variants={staggerContainer}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Enrolled Courses"
              value={totalCourses.toString()}
              icon={BookOpen}
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Avg. Progress"
              value={`${avgProgress}%`}
              icon={Clock}
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Completed"
              value={completedCourses.toString()}
              icon={Trophy}
            />
          </motion.div>
          <motion.div variants={staggerItem}>
            <StatWidget
              title="Avg. Quiz Score"
              value={`${avgQuizScore}%`}
              icon={TrendingUp}
            />
          </motion.div>
        </motion.div>

        {/* Continue Learning */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Continue Learning</CardTitle>
                <Link to="/student/courses">
                  <Button variant="ghost" size="sm" className="text-indigo-600">
                    View All
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingCourses ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-video rounded-lg" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-2 w-full" />
                    </div>
                  ))}
                </div>
              ) : recentCourses.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start your learning journey by enrolling in a course.
                  </p>
                  <Link to="/courses">
                    <Button>Browse Courses</Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {recentCourses.map((course) => (
                    <Link
                      key={course.id}
                      to="/student/courses/$courseId"
                      params={{ courseId: course.id }}
                    >
                      <AnimatedCard>
                        <div className="group cursor-pointer">
                          <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                            <img
                              src={
                                course.thumbnailUrl || "/placeholder-course.jpg"
                              }
                              alt={course.title}
                              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <div className="h-12 w-12 rounded-full bg-white/90 flex items-center justify-center">
                                <Play className="h-6 w-6 text-indigo-600 ml-1" />
                              </div>
                            </div>
                          </div>
                          <h3 className="font-semibold line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {course.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {course.teacherName || "Unknown Instructor"}
                          </p>
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">
                                Progress
                              </span>
                              <span className="font-medium">
                                {course.progress?.percentComplete ?? 0}%
                              </span>
                            </div>
                            <Progress
                              value={course.progress?.percentComplete ?? 0}
                              className="h-2"
                            />
                          </div>
                          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              {course.progress?.percentComplete === 100
                                ? "Completed"
                                : "In Progress"}
                            </span>
                            <span>
                              {course.progress?.lastAccessedAt
                                ? formatRelativeDate(
                                    toDate(course.progress.lastAccessedAt)
                                  )
                                : formatRelativeDate(course.enrolledAt)}
                            </span>
                          </div>
                        </div>
                      </AnimatedCard>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Course Progress Summary */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Course Progress</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingCourses ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-2 w-full" />
                      </div>
                    ))}
                  </div>
                ) : enrolledCourses && enrolledCourses.length > 0 ? (
                  <div className="space-y-4">
                    {enrolledCourses.slice(0, 5).map((course) => (
                      <Link
                        key={course.id}
                        to="/student/courses/$courseId"
                        params={{ courseId: course.id }}
                        className="block"
                      >
                        <div className="space-y-2 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm line-clamp-1">
                              {course.title}
                            </h4>
                            <span className="text-sm text-muted-foreground">
                              {course.progress?.percentComplete ?? 0}%
                            </span>
                          </div>
                          <Progress
                            value={course.progress?.percentComplete ?? 0}
                            className="h-2"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-4">
                    No courses enrolled yet
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Quiz Results */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recent Quiz Results</CardTitle>
              </CardHeader>
              <CardContent>
                {quizResults && quizResults.length > 0 ? (
                  <div className="space-y-4">
                    {quizResults.slice(0, 4).map((result) => (
                      <div
                        key={result.id}
                        className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                      >
                        <div
                          className={`h-12 w-12 rounded-full flex items-center justify-center text-white font-bold ${
                            result.passed ? "bg-green-500" : "bg-red-500"
                          }`}
                        >
                          {result.percentageScore}%
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-1">
                            Quiz #{result.quizId.slice(-4)}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {result.passed ? "Passed" : "Failed"} • Score:{" "}
                            {result.score}/{result.maxScore}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Trophy className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">No quiz results yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </StudentLayout>
  );
}
