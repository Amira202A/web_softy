import { Eye, CheckCircle, Ban, Trash2, Loader2 } from "lucide-react";

interface CourseActionsMenuProps {
  courseId: string;
  courseTitle: string;
  courseStatus: string;
  isPublishing: boolean;
  isUnpublishing: boolean;
  isDeleting: boolean;
  onView: () => void;
  onPublish: () => void;
  onReject: () => void;
  onDelete: () => void;
}

export function CourseActionsMenu({
  courseStatus,
  isPublishing,
  isUnpublishing,
  isDeleting,
  onView,
  onPublish,
  onReject,
  onDelete,
}: CourseActionsMenuProps) {
  return (
    <div
      role="menu"
      aria-label="Course actions"
      className="absolute right-0 top-full mt-1 w-52 bg-popover text-popover-foreground rounded-xl shadow-xl border border-border z-50 py-1.5 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2"
    >
      <button
        role="menuitem"
        onClick={onView}
        className="w-full px-4 py-2.5 text-left text-sm hover:bg-accent flex items-center gap-3 text-popover-foreground transition-colors"
      >
        <Eye className="h-4 w-4 text-rose-500" />
        View Course
      </button>
      <div className="border-t border-border my-1.5 mx-2" />
      {courseStatus !== "published" && (
        <button
          role="menuitem"
          onClick={onPublish}
          disabled={isPublishing}
          className="w-full px-4 py-2.5 text-left text-sm text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPublishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CheckCircle className="h-4 w-4" />
          )}
          Publish Course
        </button>
      )}
      {courseStatus !== "draft" && (
        <button
          role="menuitem"
          onClick={onReject}
          disabled={isUnpublishing}
          className="w-full px-4 py-2.5 text-left text-sm text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isUnpublishing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Ban className="h-4 w-4" />
          )}
          {courseStatus === "published" ? "Unpublish Course" : "Reject Course"}
        </button>
      )}
      <div className="border-t border-border my-1.5 mx-2" />
      <button
        role="menuitem"
        onClick={onDelete}
        disabled={isDeleting}
        className="w-full px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isDeleting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
        Delete Course
      </button>
    </div>
  );
}
