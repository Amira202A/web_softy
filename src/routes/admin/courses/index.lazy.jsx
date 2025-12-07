import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BookOpen, CheckCircle, Clock, TrendingUp } from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import {
  AdminLayout,
  useToast,
  CourseStatsCard,
  CourseFilters,
  CoursesTable,
  DeleteCourseDialog,
} from "@/components";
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

export const Route = createLazyFileRoute("/admin/courses/")({
  component: AdminCoursesPage,
});

function AdminCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionMenuOpen, setActionMenuOpen] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const navigate = useNavigate();
  const menuRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActionMenuOpen(null);
      }
    };

    if (actionMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [actionMenuOpen]);

  const { data: coursesData, isLoading } = useCourses();
  const publishCourseMutation = usePublishCourse();
  const unpublishCourseMutation = useUnpublishCourse();
  const deleteCourseMutation = useDeleteCourse();
  const { success, error } = useToast();

  const courses = useMemo(
    () => coursesData?.courses ?? [],
    [coursesData?.courses]
  );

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

  const handlePublish = async (courseId) => {
    try {
      await publishCourseMutation.mutateAsync(courseId);
      success("Course published successfully");
      setActionMenuOpen(null);
    } catch {
      error("Failed to publish course");
    }
  };

  const openDeleteDialog = (courseId, courseTitle) => {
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

  const handleViewCourse = (courseId) => {
    navigate({ to: "/courses/$courseId", params: { courseId } });
    setActionMenuOpen(null);
  };

  const handleReject = async (courseId) => {
    try {
      await unpublishCourseMutation.mutateAsync(courseId);
      success("Course rejected and moved to draft");
      setActionMenuOpen(null);
    } catch {
      error("Failed to reject course");
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";
    let d;
    if (date instanceof Date) {
      d = date;
    } else if (
      typeof date === "object" &&
      date !== null &&
      "toDate" in date &&
      typeof date.toDate === "function"
    ) {
      d = date.toDate();
    } else if (typeof date === "object" && date !== null && "seconds" in date) {
      d = new Date(date.seconds * 1000);
    } else {
      return "-";
    }
    return d.toLocaleDateString("fr-TN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <AdminLayout>
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="space-y-6 p-6"
      >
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

        <motion.div
          variants={staggerItem}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <CourseStatsCard
            icon={BookOpen}
            iconBgColor="bg-blue-100"
            iconColor="text-blue-600"
            value={stats.total}
            label="Total Courses"
            isLoading={isLoading}
          />
          <CourseStatsCard
            icon={CheckCircle}
            iconBgColor="bg-green-100"
            iconColor="text-green-600"
            value={stats.published}
            label="Published"
            isLoading={isLoading}
          />
          <CourseStatsCard
            icon={Clock}
            iconBgColor="bg-amber-100"
            iconColor="text-amber-600"
            value={stats.draft}
            label="Drafts"
            isLoading={isLoading}
          />
          <CourseStatsCard
            icon={TrendingUp}
            iconBgColor="bg-emerald-100"
            iconColor="text-emerald-600"
            value={formatPrice(stats.totalRevenue)}
            label="Total Revenue"
            isLoading={isLoading}
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <CourseFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <CoursesTable
            courses={filteredCourses}
            isLoading={isLoading}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            actionMenuOpen={actionMenuOpen}
            onToggleMenu={(courseId) =>
              setActionMenuOpen(actionMenuOpen === courseId ? null : courseId)
            }
            onView={handleViewCourse}
            onPublish={handlePublish}
            onReject={handleReject}
            onDelete={openDeleteDialog}
            isPublishing={publishCourseMutation.isPending}
            isUnpublishing={unpublishCourseMutation.isPending}
            isDeleting={deleteCourseMutation.isPending}
            formatDate={formatDate}
          />
        </motion.div>
      </motion.div>

      <DeleteCourseDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        courseTitle={courseToDelete?.title ?? null}
        isDeleting={deleteCourseMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </AdminLayout>
  );
}
