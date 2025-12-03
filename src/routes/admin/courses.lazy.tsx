import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Search,
  MoreVertical,
  BookOpen,
  Users,
  Eye,
  CheckCircle,
  Clock,
  TrendingUp,
  Loader2,
  Trash2,
  Ban,
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/layouts/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";
import { formatPrice } from "@/utils/currency";
import {
  useCourses,
  usePublishCourse,
  useUnpublishCourse,
  useDeleteCourse,
} from "@/hooks";
import { useToast } from "@/components/ui/toast";
import type { CourseStatus } from "@/types";

export const Route = createLazyFileRoute("/admin/courses")({
  component: AdminCoursesPage,
});

function AdminCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<CourseStatus | "all">("all");
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActionMenuOpen(null);
      }
    };

    if (actionMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [actionMenuOpen]);

  // Fetch courses from Firebase
  const { data: coursesData, isLoading } = useCourses();
  const publishCourseMutation = usePublishCourse();
  const unpublishCourseMutation = useUnpublishCourse();
  const deleteCourseMutation = useDeleteCourse();
  const { success, error } = useToast();

  const courses = useMemo(
    () => coursesData?.courses ?? [],
    [coursesData?.courses]
  );

  // Filter courses
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.teacherName?.toLowerCase() ?? "").includes(
          searchQuery.toLowerCase()
        );
      const matchesStatus =
        statusFilter === "all" || course.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [courses, searchQuery, statusFilter]);

  // Calculate stats
  const stats = useMemo(
    () => ({
      total: courses.length,
      published: courses.filter((c) => c.status === "published").length,
      draft: courses.filter((c) => c.status === "draft").length,
      pending: courses.filter((c) => c.status === "pending").length,
      totalRevenue: courses.reduce(
        (sum, c) => sum + (c.price ?? 0) * (c.enrollmentCount ?? 0),
        0
      ),
    }),
    [courses]
  );

  const handlePublish = async (courseId: string) => {
    try {
      await publishCourseMutation.mutateAsync(courseId);
      success("Course published successfully");
      setActionMenuOpen(null);
    } catch {
      error("Failed to publish course");
    }
  };

  const openDeleteDialog = (courseId: string, courseTitle: string) => {
    setCourseToDelete({ id: courseId, title: courseTitle });
    setDeleteDialogOpen(true);
    setActionMenuOpen(null);
  };

  const handleConfirmDelete = async () => {
    if (!courseToDelete) return;
    try {
      await deleteCourseMutation.mutateAsync(courseToDelete.id);
      success("Course deleted successfully");
      setDeleteDialogOpen(false);
      setCourseToDelete(null);
    } catch {
      error("Failed to delete course");
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setCourseToDelete(null);
  };

  const handleViewCourse = (courseId: string) => {
    navigate({ to: "/courses/$courseId", params: { courseId } });
    setActionMenuOpen(null);
  };

  const handleReject = async (courseId: string) => {
    try {
      await unpublishCourseMutation.mutateAsync(courseId);
      success("Course rejected and moved to draft");
      setActionMenuOpen(null);
    } catch {
      error("Failed to reject course");
    }
  };

  const formatDate = (date: unknown) => {
    if (!date) return "-";
    let d: Date;
    if (date instanceof Date) {
      d = date;
    } else if (
      typeof date === "object" &&
      date !== null &&
      "toDate" in date &&
      typeof (date as { toDate: () => Date }).toDate === "function"
    ) {
      d = (date as { toDate: () => Date }).toDate();
    } else if (typeof date === "object" && date !== null && "seconds" in date) {
      // Handle Firestore Timestamp-like objects
      d = new Date((date as { seconds: number }).seconds * 1000);
    } else {
      return "-";
    }
    return d.toLocaleDateString("fr-TN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status: CourseStatus) => {
    switch (status) {
      case "published":
        return (
          <Badge className="bg-green-100 text-green-700">
            <CheckCircle className="h-3 w-3 mr-1" />
            Published
          </Badge>
        );
      case "draft":
        return (
          <Badge className="bg-gray-100 text-gray-700">
            <Clock className="h-3 w-3 mr-1" />
            Draft
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-100 text-amber-700">
            <Clock className="h-3 w-3 mr-1" />
            Pending Review
          </Badge>
        );
      default:
        return <Badge className="bg-gray-100 text-gray-700">{status}</Badge>;
    }
  };

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
        {/* Header */}
        <motion.div
          variants={fadeSlideUp}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Course Management
            </h1>
            <p className="text-muted-foreground">
              Review, approve, and manage all platform courses
            </p>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">
                      {stats.total}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">Total Courses</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">
                      {stats.published}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">Published</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg">
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">
                      {stats.draft}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">Drafts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">
                      {formatPrice(stats.totalRevenue)}
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={staggerItem} className="flex flex-wrap gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search courses or teachers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as CourseStatus | "all")
            }
            aria-label="Filter by status"
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="pending">Pending Review</option>
            <option value="draft">Draft</option>
          </select>
        </motion.div>

        {/* Courses Table */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    No courses found
                  </h3>
                  <p>
                    {searchQuery || statusFilter !== "all"
                      ? "Try adjusting your filters"
                      : "No courses have been created yet"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-rose-200 bg-rose-50 dark:bg-rose-900/20">
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Course
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Teacher
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Status
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Students
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Price
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Created
                        </th>
                        <th className="p-4 text-left text-sm font-semibold text-foreground">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCourses.map((course) => (
                        <tr
                          key={course.id}
                          className="border-b border-rose-100 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-16 rounded-lg overflow-hidden bg-rose-50 shrink-0">
                                {course.thumbnailUrl ? (
                                  <img
                                    src={course.thumbnailUrl}
                                    alt={course.title}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="h-full w-full flex items-center justify-center bg-rose-100">
                                    <BookOpen className="h-5 w-5 text-rose-600" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-foreground">
                                  {course.title}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {course.level ?? "General"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src="" />
                                <AvatarFallback className="bg-rose-100 text-rose-700 text-xs">
                                  {(course.teacherName ?? "T").charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium text-foreground">
                                {course.teacherName ?? "Unknown"}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            {getStatusBadge(course.status)}
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-1 text-foreground font-medium">
                              <Users className="h-4 w-4 text-rose-500" />
                              {course.enrollmentCount ?? 0}
                            </div>
                          </td>
                          <td className="p-4 font-medium text-foreground">
                            {formatPrice(course.price ?? 0)}
                          </td>
                          <td className="p-4 text-sm text-muted-foreground">
                            {formatDate(course.createdAt)}
                          </td>
                          <td className="p-4">
                            <div className="relative">
                              <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Actions for ${course.title}`}
                                aria-expanded={actionMenuOpen === course.id}
                                aria-haspopup="menu"
                                onClick={() =>
                                  setActionMenuOpen(
                                    actionMenuOpen === course.id
                                      ? null
                                      : course.id
                                  )
                                }
                                className="hover:bg-rose-50 hover:text-rose-600"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                              {actionMenuOpen === course.id && (
                                <div
                                  role="menu"
                                  aria-label="Course actions"
                                  className="absolute right-0 top-full mt-1 w-52 bg-popover text-popover-foreground rounded-xl shadow-xl border border-border z-50 py-1.5 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2"
                                >
                                  <button
                                    role="menuitem"
                                    onClick={() => handleViewCourse(course.id)}
                                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-accent flex items-center gap-3 text-popover-foreground transition-colors"
                                  >
                                    <Eye className="h-4 w-4 text-rose-500" />
                                    View Course
                                  </button>
                                  <div className="border-t border-border my-1.5 mx-2" />
                                  {course.status !== "published" && (
                                    <button
                                      role="menuitem"
                                      onClick={() => handlePublish(course.id)}
                                      disabled={publishCourseMutation.isPending}
                                      className="w-full px-4 py-2.5 text-left text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {publishCourseMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle className="h-4 w-4" />
                                      )}
                                      Publish Course
                                    </button>
                                  )}
                                  {course.status !== "draft" && (
                                    <button
                                      role="menuitem"
                                      onClick={() => handleReject(course.id)}
                                      disabled={
                                        unpublishCourseMutation.isPending
                                      }
                                      className="w-full px-4 py-2.5 text-left text-sm text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                      {unpublishCourseMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Ban className="h-4 w-4" />
                                      )}
                                      {course.status === "published"
                                        ? "Unpublish Course"
                                        : "Reject Course"}
                                    </button>
                                  )}
                                  <div className="border-t border-border my-1.5 mx-2" />
                                  <button
                                    role="menuitem"
                                    onClick={() =>
                                      openDeleteDialog(course.id, course.title)
                                    }
                                    disabled={deleteCourseMutation.isPending}
                                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                  >
                                    {deleteCourseMutation.isPending ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Trash2 className="h-4 w-4" />
                                    )}
                                    Delete Course
                                  </button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-left">
            <div className="mx-auto sm:mx-0 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-xl">Delete Course</DialogTitle>
            <DialogDescription className="text-base mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                "{courseToDelete?.title}"
              </span>
              ? This action cannot be undone and all associated data will be
              permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-3 sm:gap-2">
            <Button
              variant="outline"
              onClick={handleCancelDelete}
              disabled={deleteCourseMutation.isPending}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteCourseMutation.isPending}
              className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteCourseMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Course
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
