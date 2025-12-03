import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth, useUserRole } from "@/hooks/useAuth";
import type { UserRole } from "@/types";

// ============================================
// Auth Guard Component
// ============================================

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  redirectTo?: string;
  fallback?: React.ReactNode;
}

/**
 * AuthGuard component that protects routes based on authentication and roles
 */
export function AuthGuard({
  children,
  allowedRoles,
  redirectTo = "/login",
  fallback,
}: AuthGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;

    // Not authenticated
    if (!isAuthenticated) {
      navigate({ to: redirectTo });
      return;
    }

    // User is blocked
    if (user?.blocked) {
      navigate({ to: "/blocked" });
      return;
    }

    // Role check
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      navigate({ to: "/unauthorized" });
      return;
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, navigate, redirectTo]);

  // Loading state
  if (isLoading) {
    return (
      fallback ?? (
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      )
    );
  }

  // Not authenticated or not authorized
  if (
    !isAuthenticated ||
    (allowedRoles && user && !allowedRoles.includes(user.role))
  ) {
    return null;
  }

  return <>{children}</>;
}

// ============================================
// Role-Specific Guards
// ============================================

interface RoleGuardProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Guard for student-only routes
 */
export function StudentGuard({ children, fallback }: RoleGuardProps) {
  return (
    <AuthGuard allowedRoles={["student", "admin"]} fallback={fallback}>
      {children}
    </AuthGuard>
  );
}

/**
 * Guard for teacher-only routes
 */
export function TeacherGuard({ children, fallback }: RoleGuardProps) {
  return (
    <AuthGuard allowedRoles={["teacher", "admin"]} fallback={fallback}>
      {children}
    </AuthGuard>
  );
}

/**
 * Guard for admin-only routes
 */
export function AdminGuard({ children, fallback }: RoleGuardProps) {
  return (
    <AuthGuard allowedRoles={["admin"]} fallback={fallback}>
      {children}
    </AuthGuard>
  );
}

// ============================================
// Conditional Render by Role
// ============================================

interface ShowForRoleProps {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Conditionally render content based on user role
 */
export function ShowForRole({
  roles,
  children,
  fallback = null,
}: ShowForRoleProps) {
  const role = useUserRole();

  if (!role || !roles.includes(role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// ============================================
// Hooks for Route Guards
// ============================================

/**
 * Hook to create a beforeLoad guard for TanStack Router
 */
export function useRouteGuard() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return {
    isLoading,
    isAuthenticated,
    user,
    requireAuth: () => {
      if (!isAuthenticated) {
        throw new Error("Unauthorized");
      }
    },
    requireRole: (roles: UserRole[]) => {
      if (!isAuthenticated) {
        throw new Error("Unauthorized");
      }
      if (!user || !roles.includes(user.role)) {
        throw new Error("Forbidden");
      }
    },
  };
}
