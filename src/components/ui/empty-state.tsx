import { motion } from "framer-motion";
import { type LucideIcon, FileQuestion, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: (() => void) | undefined;
  className?: string;
}

export function EmptyState({
  icon: Icon = FileQuestion,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}: EmptyStateProps) {
  const hasAction = actionLabel && (actionHref || onAction);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}
    >
      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-sm mb-6">
        {description}
      </p>
      {hasAction && actionHref && (
        <Link to={actionHref}>
          <Button>
            <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
            {actionLabel}
          </Button>
        </Link>
      )}
      {hasAction && !actionHref && onAction && (
        <Button onClick={onAction}>
          <Plus className="w-4 h-4 mr-2" aria-hidden="true" />
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
}

export function EmptyCourseList() {
  return (
    <EmptyState
      title="No courses yet"
      description="Get started by creating your first course."
      actionLabel="Create Course"
      actionHref="/teacher/courses/new"
    />
  );
}

export function EmptyModuleList({
  onAdd,
}: {
  onAdd?: (() => void) | undefined;
}) {
  return (
    <EmptyState
      title="No modules yet"
      description="Add modules to organize your course content."
      {...(onAdd ? { actionLabel: "Add Module", onAction: onAdd } : {})}
    />
  );
}

export function EmptyQuizList({ onAdd }: { onAdd?: (() => void) | undefined }) {
  return (
    <EmptyState
      title="No quizzes yet"
      description="Create quizzes to assess student learning."
      {...(onAdd ? { actionLabel: "Create Quiz", onAction: onAdd } : {})}
    />
  );
}

export function EmptyStudentCourseList() {
  return (
    <EmptyState
      title="No courses enrolled"
      description="Browse our catalog and enroll in courses to start learning."
      actionLabel="Browse Courses"
      actionHref="/courses"
    />
  );
}

export function EmptySearchResults({ query }: { query?: string }) {
  return (
    <EmptyState
      title="No results found"
      description={
        query
          ? `No courses match "${query}". Try adjusting your search.`
          : "No courses match your filters. Try adjusting your criteria."
      }
    />
  );
}

export function EmptyPaymentHistory() {
  return (
    <EmptyState
      title="No payment history"
      description="Your payment history will appear here after you make a purchase."
      actionLabel="Browse Courses"
      actionHref="/courses"
    />
  );
}

export function EmptyUserList() {
  return (
    <EmptyState
      title="No users found"
      description="No users match your current filters."
    />
  );
}
