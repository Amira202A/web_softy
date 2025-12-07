import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Play, CheckCircle, BarChart, BookOpen, Search } from "lucide-react";
import { useState, useMemo } from "react";
import { StudentLayout } from "@/components/layouts/StudentLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { useEnrolledCourses } from "@/hooks/useCourse";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { CATEGORIES } from "@/config/constants";

export const Route = createLazyFileRoute("/student/courses/")({
  component: StudentCoursesPage,
});

type FilterType = "all" | "in-progress" | "completed" | "not-started";

function StudentCoursesPage() {
  const { user } = useAuth();
  const { data: enrolledCourses, isLoading } = useEnrolledCourses(user?.id);

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const filteredCourses = useMemo(() => {
    if (!enrolledCourses) return [];

    return enrolledCourses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.teacherName || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const progress = course.progress?.percentComplete ?? 0;

      switch (filter) {
        case "in-progress":
          return progress > 0 && progress < 100;
        case "completed":
          return progress === 100;
        case "not-started":
          return progress === 0;
        default:
          return true;
      }
    });
  }, [enrolledCourses, searchQuery, filter]);

  const stats = useMemo(() => {
    if (!enrolledCourses) return { total: 0, inProgress: 0, completed: 0 };

    return {
      total: enrolledCourses.length,
      inProgress: enrolledCourses.filter((c) => {
        const p = c.progress?.percentComplete ?? 0;
        return p > 0 && p < 100;
      }).length,
      completed: enrolledCourses.filter(
        (c) => c.progress?.percentComplete === 100
      ).length,
    };
  }, [enrolledCourses]);

  const filters: { value: FilterType; label: string }[] = [
    { value: "all", label: "All Courses" },
    { value: "in-progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "not-started", label: "Not Started" },
  ];

  return (
    <StudentLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6 pb-8"
      >
        {/* Header */}
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold">My Courses</h1>
          <p className="text-muted-foreground">
            Continue learning and track your progress
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem} className="grid grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-200 dark:border-indigo-800">
            <CardContent className="p-4 text-center">
              <BookOpen className="h-6 w-6 mx-auto mb-2 text-indigo-600" />
              <p className="text-2xl font-bold text-indigo-600">
                {stats.total}
              </p>
              <p className="text-xs text-muted-foreground">Total Enrolled</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-200 dark:border-amber-800">
            <CardContent className="p-4 text-center">
              <BarChart className="h-6 w-6 mx-auto mb-2 text-amber-600" />
              <p className="text-2xl font-bold text-amber-600">
                {stats.inProgress}
              </p>
              <p className="text-xs text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-200 dark:border-emerald-800">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-6 w-6 mx-auto mb-2 text-emerald-600" />
              <p className="text-2xl font-bold text-emerald-600">
                {stats.completed}
              </p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Search and Filter */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col sm:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search your courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {filters.map((f) => (
              <Button
                key={f.value}
                variant={filter === f.value ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <div className="flex">
                  <Skeleton className="w-32 sm:w-40 h-32" />
                  <CardContent className="flex-1 p-4 space-y-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-2 w-full" />
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <motion.div variants={fadeSlideUp} className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {enrolledCourses?.length === 0
                ? "No courses enrolled yet"
                : "No courses found"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {enrolledCourses?.length === 0
                ? "Browse our catalog to find your first course"
                : "Try adjusting your search or filters"}
            </p>
            {enrolledCourses?.length === 0 && (
              <Link to="/courses">
                <Button>Browse Courses</Button>
              </Link>
            )}
          </motion.div>
        ) : (
          <motion.div
            variants={staggerContainer}
            className="grid gap-4 md:grid-cols-2"
          >
            {filteredCourses.map((course) => {
              const progress = course.progress?.percentComplete ?? 0;
              const categoryLabel =
                CATEGORIES.find((c) => c.id === course.category)?.label ||
                course.category;

              return (
                <motion.div key={course.id} variants={staggerItem}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow group">
                    <div className="flex">
                      {/* Thumbnail */}
                      <div className="relative w-32 sm:w-40 shrink-0">
                        <img
                          src={course.thumbnailUrl || "/placeholder-course.jpg"}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Link
                            to="/student/courses/$courseId"
                            params={{ courseId: course.id }}
                          >
                            <Button
                              size="sm"
                              className="bg-white/20 backdrop-blur-sm hover:bg-white/30"
                            >
                              <Play className="h-4 w-4 mr-1" />
                              {progress === 0 ? "Start" : "Resume"}
                            </Button>
                          </Link>
                        </div>
                        {progress === 100 &&
                          course.progress?.certificateIssued && (
                            <Badge className="absolute top-2 left-2 bg-emerald-500">
                              Certificate Ready
                            </Badge>
                          )}
                      </div>

                      {/* Content */}
                      <CardContent className="flex-1 p-4">
                        <div className="flex flex-col h-full">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <Badge
                                variant="secondary"
                                className="text-xs mb-1"
                              >
                                {categoryLabel}
                              </Badge>
                              <Link
                                to="/student/courses/$courseId"
                                params={{ courseId: course.id }}
                              >
                                <h3 className="font-semibold line-clamp-1 hover:text-indigo-600 transition-colors">
                                  {course.title}
                                </h3>
                              </Link>
                              <p className="text-sm text-muted-foreground">
                                {course.teacherName || "Unknown Instructor"}
                              </p>
                            </div>
                          </div>

                          <div className="mt-auto space-y-2">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" />
                                {course.progress?.completedModuleIds?.length ??
                                  0}
                                /{course.moduleIds?.length ?? 0} modules
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {course.level}
                              </Badge>
                            </div>
                            <Progress value={progress} className="h-2" />
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium">
                                {progress}% complete
                              </span>
                              {progress === 100 ? (
                                <span className="text-xs text-emerald-600 font-medium">
                                  Completed!
                                </span>
                              ) : progress > 0 ? (
                                <span className="text-xs text-muted-foreground">
                                  In Progress
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  Not Started
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </motion.div>
    </StudentLayout>
  );
}
