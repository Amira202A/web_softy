import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Users,
  TrendingUp,
  DollarSign,
  Clock,
  BarChart3,
  BookOpen,
  Award,
  Calendar,
} from "lucide-react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import {
  useCourse,
  useModulesByCourse,
  useCourseAnalytics,
  useQuizzesByCourse,
  useQuizAnalytics,
} from "@/hooks";
import { formatPrice } from "@/utils/currency";
import type { Module, Quiz } from "@/types";

export const Route = createLazyFileRoute(
  "/teacher/courses/$courseId/analytics"
)({
  component: CourseAnalyticsPage,
});

// Component to render quiz analytics for a module
function ModuleQuizStats({ quiz }: { quiz: Quiz }) {
  const { data: quizAnalytics } = useQuizAnalytics(quiz.id);

  return (
    <div className="text-right">
      <p className="text-sm font-semibold">
        {quizAnalytics?.averageScore ?? 0}%
      </p>
      <p className="text-xs text-muted-foreground">
        {quizAnalytics?.attemptCount ?? 0} attempts
      </p>
    </div>
  );
}

function CourseAnalyticsPage() {
  const { courseId } = Route.useParams();
  const { data: course, isLoading: courseLoading } = useCourse(courseId);
  const { data: modules, isLoading: modulesLoading } =
    useModulesByCourse(courseId);
  const { data: analytics, isLoading: analyticsLoading } =
    useCourseAnalytics(courseId);
  const { data: quizzes } = useQuizzesByCourse(courseId);

  const isLoading = courseLoading || modulesLoading || analyticsLoading;

  // Get quiz for each module
  const getModuleQuiz = (moduleId: string): Quiz | undefined => {
    return quizzes?.find((q) => q.moduleId === moduleId);
  };

  if (isLoading) {
    return (
      <TeacherLayout>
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
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-64 w-full" />
            </CardContent>
          </Card>
        </div>
      </TeacherLayout>
    );
  }

  if (!course) {
    return (
      <TeacherLayout>
        <div className="p-6 flex flex-col items-center justify-center h-[60vh] gap-4">
          <BarChart3 className="h-16 w-16 text-muted-foreground" />
          <h1 className="text-xl font-semibold">Course Not Found</h1>
          <Link to="/teacher/courses">
            <Button>Back to Courses</Button>
          </Link>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6 p-6 pb-8"
      >
        {/* Header */}
        <motion.div variants={fadeSlideUp}>
          <div className="flex items-center gap-4 mb-2">
            <Link to="/teacher/courses">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">Course Analytics</h1>
              <p className="text-muted-foreground">{course.title}</p>
            </div>
            <Badge
              className={
                course.status === "published"
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                  : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
              }
            >
              {course.status === "published" ? "Published" : "Draft"}
            </Badge>
          </div>
        </motion.div>

        {/* Key Metrics */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {analytics?.totalEnrolled || course.enrollmentCount || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total Students
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {analytics?.completionRate || 0}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Completion Rate
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {formatPrice(analytics?.totalRevenue || 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {analytics?.recentEnrollments || 0}
                  </p>
                  <p className="text-xs text-muted-foreground">New (30 days)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Secondary Metrics */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Average Progress</h3>
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold">
                    {analytics?.averageProgress || 0}%
                  </span>
                </div>
                <Progress value={analytics?.averageProgress || 0} />
                <p className="text-sm text-muted-foreground">
                  Average student progress across all modules
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Course Rating</h3>
                <Award className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold">
                    {course.ratingAvg?.toFixed(1) || "N/A"}
                  </span>
                  {course.ratingAvg ? (
                    <span className="text-muted-foreground mb-1">/ 5.0</span>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  {course.ratingCount || 0} reviews from students
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Completed Students</h3>
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold">
                    {analytics?.completedCount || 0}
                  </span>
                  <span className="text-muted-foreground mb-1">
                    / {analytics?.totalEnrolled || 0}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Students who completed 100% of the course
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Module Performance */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-lg">Module Performance</h3>
                  <p className="text-sm text-muted-foreground">
                    Quiz scores and attempts per module
                  </p>
                </div>
                <BookOpen className="h-5 w-5 text-muted-foreground" />
              </div>

              {!modules || modules.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No modules in this course yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {modules.map((mod: Module, index: number) => {
                    const moduleQuiz = getModuleQuiz(mod.id);
                    return (
                      <div
                        key={mod.id}
                        className="flex items-center gap-4 p-4 rounded-lg bg-muted/50"
                      >
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-semibold text-sm">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{mod.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {mod.contentIds?.length || 0} content items
                            {moduleQuiz ? " • Has quiz" : ""}
                          </p>
                        </div>
                        {moduleQuiz ? (
                          <ModuleQuizStats quiz={moduleQuiz} />
                        ) : (
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">
                              No quiz
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Quick Actions</h3>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/teacher/courses/$courseId/edit"
                  params={{ courseId }}
                >
                  <Button
                    variant="outline"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white border-0"
                  >
                    Edit Course
                  </Button>
                </Link>
                <Link to="/courses/$courseId" params={{ courseId }}>
                  <Button variant="outline">Preview Course</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </TeacherLayout>
  );
}

export default CourseAnalyticsPage;
