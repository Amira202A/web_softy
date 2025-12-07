import { BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CourseTableRow } from "./CourseTableRow";

interface Course {
  id: string;
  title: string;
  thumbnailUrl?: string;
  level?: string;
  teacherName?: string;
  status: string;
  enrollmentCount?: number;
  price?: number;
  createdAt: unknown;
}

interface CoursesTableProps {
  courses: Course[];
  isLoading: boolean;
  searchQuery: string;
  statusFilter: string;
  actionMenuOpen: string | null;
  onToggleMenu: (courseId: string) => void;
  onView: (courseId: string) => void;
  onPublish: (courseId: string) => void;
  onReject: (courseId: string) => void;
  onDelete: (courseId: string, title: string) => void;
  isPublishing: boolean;
  isUnpublishing: boolean;
  isDeleting: boolean;
  formatDate: (date: unknown) => string;
}

export function CoursesTable({
  courses,
  isLoading,
  searchQuery,
  statusFilter,
  actionMenuOpen,
  onToggleMenu,
  onView,
  onPublish,
  onReject,
  onDelete,
  isPublishing,
  isUnpublishing,
  isDeleting,
  formatDate,
}: CoursesTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (courses.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <h3 className="text-lg font-medium text-foreground mb-2">
            No courses found
          </h3>
          <p>
            {searchQuery || statusFilter !== "all"
              ? "Try adjusting your filters"
              : "No courses have been created yet"}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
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
              {courses.map((course) => (
                <CourseTableRow
                  key={course.id}
                  course={course}
                  isMenuOpen={actionMenuOpen === course.id}
                  onToggleMenu={() => onToggleMenu(course.id)}
                  onView={() => onView(course.id)}
                  onPublish={() => onPublish(course.id)}
                  onReject={() => onReject(course.id)}
                  onDelete={() => onDelete(course.id, course.title)}
                  isPublishing={isPublishing}
                  isUnpublishing={isUnpublishing}
                  isDeleting={isDeleting}
                  formatDate={formatDate}
                />
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
