import { BookOpen, Users, MoreVertical } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CourseStatusBadge } from "../courses/CourseStatusBadge";
import { CourseActionsMenu } from "./CourseActionsMenu";
import { formatPrice } from "@/utils/currency";

interface CourseTableRowProps {
  course: {
    id: string;
    title: string;
    thumbnailUrl?: string;
    level?: string;
    teacherName?: string;
    status: string;
    enrollmentCount?: number;
    price?: number;
    createdAt: unknown;
  };
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onView: () => void;
  onPublish: () => void;
  onReject: () => void;
  onDelete: () => void;
  isPublishing: boolean;
  isUnpublishing: boolean;
  isDeleting: boolean;
  formatDate: (date: unknown) => string;
}

export function CourseTableRow({
  course,
  isMenuOpen,
  onToggleMenu,
  onView,
  onPublish,
  onReject,
  onDelete,
  isPublishing,
  isUnpublishing,
  isDeleting,
  formatDate,
}: CourseTableRowProps) {
  return (
    <tr className="border-b border-rose-100 hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors">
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
            <p className="font-medium text-foreground">{course.title}</p>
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
        <CourseStatusBadge status={course.status as any} />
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
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            onClick={onToggleMenu}
            className="hover:bg-rose-50 hover:text-rose-600"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
          {isMenuOpen && (
            <CourseActionsMenu
              courseId={course.id}
              courseTitle={course.title}
              courseStatus={course.status}
              isPublishing={isPublishing}
              isUnpublishing={isUnpublishing}
              isDeleting={isDeleting}
              onView={onView}
              onPublish={onPublish}
              onReject={onReject}
              onDelete={onDelete}
            />
          )}
        </div>
      </td>
    </tr>
  );
}
