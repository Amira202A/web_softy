import type { User, UserRole, Course } from "@/types";

// ============================================
// Permission Actions
// ============================================

export type PermissionAction =
  // Course Actions
  | "view_course"
  | "create_course"
  | "edit_course"
  | "delete_course"
  | "publish_course"
  | "purchase_course"
  | "enroll_course"
  // Module Actions
  | "create_module"
  | "edit_module"
  | "delete_module"
  | "view_content"
  // Quiz Actions
  | "create_quiz"
  | "edit_quiz"
  | "delete_quiz"
  | "take_quiz"
  | "view_quiz_results"
  | "view_quiz_stats"
  // User Actions
  | "view_users"
  | "edit_user"
  | "block_user"
  | "delete_user"
  | "change_role"
  // Payment Actions
  | "view_payments"
  | "process_refund"
  // Commercial Actions
  | "manage_promotions"
  | "manage_subscriptions"
  | "manage_pricing"
  // Analytics Actions
  | "view_analytics"
  | "view_admin_analytics"
  // Review Actions
  | "create_review"
  | "delete_review"
  // Audit Actions
  | "view_audit_log";

export type PermissionResource =
  | "course"
  | "module"
  | "quiz"
  | "user"
  | "payment"
  | "promotion"
  | "review"
  | "analytics";

export interface PermissionContext {
  course?: Course;
  targetUser?: User;
  ownedCourseIds?: string[];
  enrolledCourseIds?: string[];
}

// ============================================
// Permission Checker
// ============================================

export function canUser(
  user: User | null,
  action: PermissionAction,
  context: PermissionContext = {}
): boolean {
  if (!user) return false;
  if (user.blocked) return false;

  const { role } = user;
  const {
    course,
    targetUser: _targetUser,
    ownedCourseIds = [],
    enrolledCourseIds = [],
  } = context;

  // Admin can do everything
  if (role === "admin") return true;

  switch (action) {
    // Course Actions
    case "view_course":
      return true; // Everyone can view published courses

    case "create_course":
      // Admin already returned true above, so here we only handle teacher
      return role === "teacher" && user.flags?.canCreateCourse !== false;

    case "edit_course":
    case "delete_course":
    case "publish_course":
      if (role === "teacher" && course) {
        return course.teacherId === user.id;
      }
      return false;

    case "purchase_course":
      if (role !== "student") return false;
      if (!course) return false;
      // Can't purchase if already enrolled
      return !enrolledCourseIds.includes(course.id);

    case "enroll_course":
      return role === "student" && course?.type === "free";

    // Module Actions
    case "create_module":
    case "edit_module":
    case "delete_module":
      if (role === "teacher" && course) {
        return course.teacherId === user.id;
      }
      return false;

    case "view_content":
      if (!course) return false;
      if (role === "teacher" && course.teacherId === user.id) return true;
      if (role === "student") {
        return (
          course.type === "free" ||
          course.type === "preview" ||
          enrolledCourseIds.includes(course.id)
        );
      }
      return false;

    // Quiz Actions
    case "create_quiz":
    case "edit_quiz":
    case "delete_quiz":
      if (role === "teacher" && course) {
        return course.teacherId === user.id;
      }
      return false;

    case "take_quiz":
      if (role !== "student") return false;
      if (!course) return false;
      return enrolledCourseIds.includes(course.id);

    case "view_quiz_results":
      if (role === "student") return true; // Own results
      if (role === "teacher" && course) {
        return course.teacherId === user.id;
      }
      return false;

    case "view_quiz_stats":
      if (role === "teacher" && course) {
        return course.teacherId === user.id;
      }
      return false;

    // User Actions (Admin only except view own)
    case "view_users":
    case "edit_user":
    case "block_user":
    case "delete_user":
    case "change_role":
      return false;

    // Payment Actions (Admin only)
    case "view_payments":
    case "process_refund":
      return false;

    // Commercial Actions (Admin only)
    case "manage_promotions":
    case "manage_subscriptions":
    case "manage_pricing":
      return false;

    // Analytics Actions
    case "view_analytics":
      if (role === "teacher") {
        // Teachers can view analytics for their own courses
        return ownedCourseIds.length > 0;
      }
      return false;

    case "view_admin_analytics":
      return false;

    // Review Actions
    case "create_review":
      if (role !== "student") return false;
      if (!course) return false;
      return (
        user.flags?.canReview !== false && enrolledCourseIds.includes(course.id)
      );

    case "delete_review":
      return false; // Only admin

    // Audit Actions
    case "view_audit_log":
      return false;

    default:
      return false;
  }
}

// ============================================
// Role-Based Helpers
// ============================================

export function isAdmin(user: User | null): boolean {
  return user?.role === "admin";
}

export function isTeacher(user: User | null): boolean {
  return user?.role === "teacher";
}

export function isStudent(user: User | null): boolean {
  return user?.role === "student";
}

export function hasRole(user: User | null, roles: UserRole[]): boolean {
  return user !== null && roles.includes(user.role);
}

export function isBlocked(user: User | null): boolean {
  return user?.blocked === true;
}

// ============================================
// Route Guards
// ============================================

export function getRedirectForUser(
  user: User | null,
  requiredRoles: UserRole[]
): string | null {
  if (!user) {
    return "/login";
  }

  if (user.blocked) {
    return "/blocked";
  }

  if (!requiredRoles.includes(user.role)) {
    return "/unauthorized";
  }

  return null; // No redirect needed
}

export function getDefaultDashboard(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboards/admin";
    case "teacher":
      return "/dashboards/teacher";
    case "student":
    default:
      return "/dashboard";
  }
}
