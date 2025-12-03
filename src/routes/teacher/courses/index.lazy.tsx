import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Copy,
  BarChart,
  Users,
  DollarSign,
  BookOpen,
  Clock,
  ClockAlert,
  CheckCircle,
} from "lucide-react";
import { useState, useMemo } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import {
  useTeacherCourses,
  useDeleteCourse,
  useCreateCourse,
} from "@/hooks/useCourse";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/components/ui/toast";
import { formatFirestoreDate } from "@/utils/date";
import type { Course, CourseStatus } from "@/types";

export const Route = createLazyFileRoute("/teacher/courses/")({
  component: TeacherCoursesPage,
});

type StatusFilter = "all" | CourseStatus;

const statusConfig: Record<
  CourseStatus,
  { label: string; color: string; icon: typeof CheckCircle }
> = {
  published: {
    label: "Published",
    color:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    icon: CheckCircle,
  },
  pending: {
    label: "In Review",
    color:
      "bg-yellow-100 text-yellow-900 dark:bg-yellow-900/40 dark:text-yellow-200",
    icon: ClockAlert,
  },
  draft: {
    label: "Draft",
    color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400",
    icon: Clock,
  },
};

function TeacherCoursesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, isLoading, error } = useTeacherCourses(user?.id || "");
  const deleteCourseMutation = useDeleteCourse();
  const createCourseMutation = useCreateCourse();

  const courses = useMemo(() => data?.courses || [], [data?.courses]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showDropdown, setShowDropdown] = useState<string | null>(null);

  const filteredCourses = useMemo(() => {
    return courses.filter((course: Course) => {
      const matchesSearch = course.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || course.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [courses, searchQuery, statusFilter]);

  const stats = useMemo(
    () => ({
      total: courses.length,
      published: courses.filter((c: Course) => c.status === "published").length,
      totalStudents: courses.reduce(
        (sum: number, c: Course) => sum + (c.enrollmentCount || 0),
        0
      ),
      totalRevenue: 0,
    }),
    [courses]
  );

  const handleDeleteCourse = async (courseId: string) => {
    try {
      await deleteCourseMutation.mutateAsync(courseId);
      toast({
        title: "Course Deleted",
        description: "The course has been deleted successfully",
      });
      setShowDropdown(null);
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete course",
        variant: "destructive",
      });
    }
  };

  const handleDuplicateCourse = async (course: Course) => {
    try {
      await createCourseMutation.mutateAsync({
        title: `${course.title} (Copy)`,
        description: course.description,
        level: course.level,
        category: course.category,
        type: course.type,
        price: course.price ?? 0,
        status: "draft",
        teacherId: user?.id || "",
        teacherName: user?.displayName || "",
        thumbnailUrl: course.thumbnailUrl ?? "",
        previewVideoUrl: course.previewVideoUrl ?? "",
        tags: course.tags ?? [],
        moduleIds: [],
      });
      toast({
        title: "Course Duplicated",
        description: "A copy of the course has been created as a draft",
      });
      setShowDropdown(null);
    } catch {
      toast({
        title: "Error",
        description: "Failed to duplicate course",
        variant: "destructive",
      });
    }
  };

  if (!user) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-gray-600">Please log in to view your courses</p>
        </div>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-red-600">Error loading courses: {error.message}</p>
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
        className="space-y-6 pb-8"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="text-2xl font-bold">My Courses</h1>
            <p className="text-muted-foreground">
              Manage and create your courses
            </p>
          </div>
          <Link to="/teacher/courses/new">
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Create Course
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total Courses</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.published}</p>
                  <p className="text-xs text-muted-foreground">Published</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <Users className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {stats.totalStudents.toLocaleString()}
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
                <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    ${stats.totalRevenue.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col sm:flex-row gap-4"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["all", "published", "pending", "draft"] as StatusFilter[]).map(
              (status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                  className={
                    statusFilter === status
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : ""
                  }
                >
                  {status === "all"
                    ? "All"
                    : statusConfig[status as CourseStatus].label}
                </Button>
              )
            )}
          </div>
        </motion.div>

        {/* Course List */}
        <motion.div variants={staggerContainer} className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <Skeleton className="w-full md:w-48 h-32" />
                  <CardContent className="flex-1 p-4">
                    <Skeleton className="h-6 w-1/2 mb-2" />
                    <Skeleton className="h-4 w-1/3 mb-4" />
                    <div className="grid grid-cols-4 gap-4">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </CardContent>
                </div>
              </Card>
            ))
          ) : filteredCourses.length === 0 ? (
            <Card className="p-8 text-center">
              <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No courses found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your filters"
                  : "Create your first course to get started"}
              </p>
              <Link to="/teacher/courses/new">
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Course
                </Button>
              </Link>
            </Card>
          ) : (
            filteredCourses.map((course: Course) => {
              const config = statusConfig[course.status] || statusConfig.draft;
              const StatusIcon = config.icon;

              return (
                <motion.div key={course.id} variants={staggerItem}>
                  <Card className="hover:shadow-md transition-shadow overflow-visible">
                    <div className="flex flex-col md:flex-row">
                      <div className="relative w-full md:w-48 h-32 md:h-auto shrink-0 bg-gray-100">
                        {course.thumbnailUrl ? (
                          <img
                            src={course.thumbnailUrl}
                            alt={course.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <BookOpen className="h-12 w-12 text-gray-400" />
                          </div>
                        )}
                        <Badge
                          className={`absolute top-2 left-2 ${config.color}`}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>

                      <CardContent className="flex-1 p-4">
                        <div className="flex flex-col h-full">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div>
                              <h3 className="font-semibold text-lg line-clamp-1">
                                {course.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {course.moduleIds?.length || 0} modules • $
                                {course.price || 0}
                              </p>
                            </div>
                            <div className="relative z-20">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  setShowDropdown(
                                    showDropdown === course.id
                                      ? null
                                      : course.id
                                  )
                                }
                              >
                                <MoreVertical className="h-5 w-5" />
                              </Button>
                              {showDropdown === course.id && (
                                <div className="absolute right-0 top-full mt-1 w-48 bg-card border rounded-lg shadow-lg py-1 z-50">
                                  <Link
                                    to="/courses/$courseId"
                                    params={{ courseId: course.id }}
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                                  >
                                    <Eye className="h-4 w-4" /> Preview
                                  </Link>
                                  <Link
                                    to="/teacher/courses/$courseId/edit"
                                    params={{ courseId: course.id }}
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                                  >
                                    <Edit className="h-4 w-4" /> Edit
                                  </Link>
                                  <Link
                                    to="/teacher/courses/$courseId/analytics"
                                    params={{ courseId: course.id }}
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                                  >
                                    <BarChart className="h-4 w-4" /> Analytics
                                  </Link>
                                  <button
                                    onClick={() =>
                                      handleDuplicateCourse(course)
                                    }
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                                  >
                                    <Copy className="h-4 w-4" /> Duplicate
                                  </button>
                                  <hr className="my-1" />
                                  <button
                                    onClick={() =>
                                      handleDeleteCourse(course.id)
                                    }
                                    className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2 text-red-600"
                                  >
                                    <Trash2 className="h-4 w-4" /> Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Students</p>
                              <p className="font-semibold">
                                {(course.enrollmentCount || 0).toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Revenue</p>
                              <p className="font-semibold">$0</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Rating</p>
                              <p className="font-semibold">
                                {(course.ratingAvg || 0) > 0
                                  ? `${course.ratingAvg} (${course.ratingCount || 0})`
                                  : "N/A"}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Updated</p>
                              <p className="font-semibold">
                                {formatFirestoreDate(
                                  course.updatedAt as
                                    | { seconds: number }
                                    | Date
                                    | undefined
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </motion.div>
    </TeacherLayout>
  );
}

export default TeacherCoursesPage;
