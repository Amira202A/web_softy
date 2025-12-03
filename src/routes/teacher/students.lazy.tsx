import { createLazyFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Search,
  Users,
  BookOpen,
  TrendingUp,
  Mail,
  MoreVertical,
  Eye,
  MessageSquare,
  Award,
} from "lucide-react";
import { useState, useMemo } from "react";
import { TeacherLayout } from "@/components/layouts/TeacherLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import {
  useTeacherCourses,
  useTeacherStudents,
  type TeacherStudent,
} from "@/hooks/useCourse";
import { useAuth } from "@/hooks/useAuth";
import { formatRelativeDate } from "@/utils/date";
import { getInitials } from "@/utils/formatters";
import { formatPrice } from "@/utils/currency";
import type { Course } from "@/types";

export const Route = createLazyFileRoute("/teacher/students")({
  component: TeacherStudentsPage,
});

function TeacherStudentsPage() {
  const { user } = useAuth();
  const { data: coursesData, isLoading: coursesLoading } = useTeacherCourses(
    user?.id || ""
  );
  const {
    data: students,
    isLoading: studentsLoading,
    error,
  } = useTeacherStudents(user?.id || "");

  const courses = useMemo(
    () => coursesData?.courses || [],
    [coursesData?.courses]
  );
  const isLoading = coursesLoading || studentsLoading;

  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState<string | null>(null);

  // Calculate stats
  const stats = useMemo(() => {
    const totalStudents = students?.length || 0;
    const activeCourses = courses.filter(
      (c: Course) => c.status === "published"
    ).length;

    // Calculate average completion from student progress
    let totalProgress = 0;
    let progressCount = 0;
    students?.forEach((student) => {
      student.enrolledCourses.forEach((enrollment) => {
        if (enrollment.progress !== undefined) {
          totalProgress += enrollment.progress;
          progressCount++;
        }
      });
    });
    const averageCompletion =
      progressCount > 0 ? Math.round(totalProgress / progressCount) : 0;

    // Count new students this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newThisMonth =
      students?.filter((s) => s.lastEnrolledAt >= startOfMonth).length || 0;

    return {
      totalStudents,
      activeCourses,
      averageCompletion,
      newThisMonth,
    };
  }, [courses, students]);

  // Filter students by search query
  const filteredStudents = useMemo(() => {
    if (!students) return [];
    if (!searchQuery) return students;
    const query = searchQuery.toLowerCase();
    return students.filter(
      (student) =>
        student.userEmail.toLowerCase().includes(query) ||
        student.enrolledCourses.some((ec) =>
          ec.courseTitle.toLowerCase().includes(query)
        )
    );
  }, [students, searchQuery]);

  // Calculate average progress for a student
  const getStudentAverageProgress = (student: TeacherStudent) => {
    if (!student?.enrolledCourses?.length) return 0;
    const progressValues = student.enrolledCourses
      .map((ec) => ec.progress)
      .filter((p): p is number => p !== undefined);
    if (progressValues.length === 0) return 0;
    return Math.round(
      progressValues.reduce((a, b) => a + b, 0) / progressValues.length
    );
  };

  if (!user) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-muted-foreground">
            Please log in to view your students
          </p>
        </div>
      </TeacherLayout>
    );
  }

  if (error) {
    return (
      <TeacherLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-red-600">Error loading data: {error.message}</p>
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
        <motion.div variants={fadeSlideUp}>
          <h1 className="text-2xl font-bold">Students</h1>
          <p className="text-muted-foreground">
            Manage and track your students&apos; progress
          </p>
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
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalStudents}</p>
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
                  <BookOpen className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.activeCourses}</p>
                  <p className="text-xs text-muted-foreground">
                    Active Courses
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {stats.averageCompletion}%
                  </p>
                  <p className="text-xs text-muted-foreground">Avg. Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <Award className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.newThisMonth}</p>
                  <p className="text-xs text-muted-foreground">
                    New This Month
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Search */}
        <motion.div variants={staggerItem}>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by email or course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* Students List */}
        <motion.div variants={staggerContainer} className="space-y-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                    <Skeleton className="h-8 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : filteredStudents.length === 0 ? (
            <Card className="p-8 text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No students yet</h3>
              <p className="text-muted-foreground mb-4">
                {stats.totalStudents === 0
                  ? "Once students enroll in your courses, they will appear here."
                  : "No students match your search criteria."}
              </p>
            </Card>
          ) : (
            filteredStudents.map((student) => {
              const avgProgress = getStudentAverageProgress(student);
              return (
                <motion.div key={student.userId} variants={staggerItem}>
                  <Card className="hover:shadow-md transition-shadow overflow-visible">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-emerald-100 text-emerald-700">
                            {getInitials(student.userEmail.split("@")[0])}
                          </AvatarFallback>
                        </Avatar>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">
                            {student.userEmail}
                          </h3>
                          <p className="text-sm text-muted-foreground truncate">
                            {student.enrolledCourses
                              .map((ec) => ec.courseTitle)
                              .join(", ")}
                          </p>
                        </div>

                        {/* Stats */}
                        <div className="hidden md:flex items-center gap-6">
                          <div className="text-center">
                            <p className="text-sm font-semibold">
                              {student.enrolledCourses.length}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Enrolled
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold">
                              {avgProgress}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Progress
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold">
                              {formatPrice(student.totalSpent)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Spent
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold">
                              {formatRelativeDate(student.lastEnrolledAt)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Last Enrolled
                            </p>
                          </div>
                        </div>

                        {/* Badge */}
                        <Badge
                          variant="secondary"
                          className={
                            avgProgress >= 80
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                              : avgProgress >= 50
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400"
                          }
                        >
                          {avgProgress >= 80
                            ? "Active"
                            : avgProgress >= 50
                              ? "Progressing"
                              : "New"}
                        </Badge>

                        {/* Actions */}
                        <div className="relative z-20">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setShowDropdown(
                                showDropdown === student.userId
                                  ? null
                                  : student.userId
                              )
                            }
                          >
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                          {showDropdown === student.userId && (
                            <div className="absolute right-0 top-full mt-1 w-48 bg-card border rounded-lg shadow-lg py-1 z-50">
                              <button className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2">
                                <Eye className="h-4 w-4" /> View Details
                              </button>
                              <button className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2">
                                <MessageSquare className="h-4 w-4" /> Send
                                Message
                              </button>
                              <a
                                href={`mailto:${student.userEmail}`}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-muted flex items-center gap-2"
                              >
                                <Mail className="h-4 w-4" /> Send Email
                              </a>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Mobile Stats */}
                      <div className="md:hidden mt-4 pt-4 border-t grid grid-cols-4 gap-2 text-center">
                        <div>
                          <p className="text-sm font-semibold">
                            {student.enrolledCourses.length}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Enrolled
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {avgProgress}%
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Progress
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {formatPrice(student.totalSpent)}
                          </p>
                          <p className="text-xs text-muted-foreground">Spent</p>
                        </div>
                        <div>
                          <p className="text-sm font-semibold">
                            {formatRelativeDate(student.lastEnrolledAt)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Enrolled
                          </p>
                        </div>
                      </div>
                    </CardContent>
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
