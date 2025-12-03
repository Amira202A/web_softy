/**
 * Route Guards and Authentication Utilities
 *
 * This module provides authentication and authorization guards for TanStack Router.
 * It handles role-based access control and blocked user redirection.
 */

import { redirect } from "@tanstack/react-router";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { COLLECTIONS } from "@/config/constants";
import type { User, UserRole } from "@/types";

// Cache for user document to avoid repeated fetches during navigation
let cachedUser: User | null = null;
let cacheExpiry = 0;
const CACHE_DURATION = 30000; // 30 seconds

/**
 * Get current authenticated user with their Firestore document
 * Uses caching to minimize database reads during navigation
 */
async function getCurrentUser(): Promise<User | null> {
  const firebaseUser = auth.currentUser;

  if (!firebaseUser) {
    cachedUser = null;
    return null;
  }

  // Return cached user if still valid
  if (
    cachedUser &&
    cachedUser.id === firebaseUser.uid &&
    Date.now() < cacheExpiry
  ) {
    return cachedUser;
  }

  try {
    const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    cachedUser = { id: userSnap.id, ...userSnap.data() } as User;
    cacheExpiry = Date.now() + CACHE_DURATION;

    return cachedUser;
  } catch (error) {
    console.error("Error fetching user document:", error);
    return null;
  }
}

/**
 * Clear the user cache (call on logout)
 */
export function clearUserCache(): void {
  cachedUser = null;
  cacheExpiry = 0;
}

/**
 * Guard that requires authentication
 * Redirects to /login if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw redirect({
      to: "/login",
      search: { redirect: window.location.pathname },
    });
  }

  // Check if user is blocked
  if (user.blocked) {
    throw redirect({ to: "/blocked" });
  }

  return { user };
}

/**
 * Guard that requires a specific role
 * Redirects to /unauthorized if role doesn't match
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const { user } = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    throw redirect({ to: "/unauthorized" });
  }

  return { user };
}

/**
 * Guard for admin routes
 */
export async function requireAdmin() {
  return requireRole(["admin"]);
}

/**
 * Guard for teacher routes
 */
export async function requireTeacher() {
  return requireRole(["teacher", "admin"]);
}

/**
 * Guard for student routes
 */
export async function requireStudent() {
  return requireRole(["student", "admin"]);
}

/**
 * Guard that redirects authenticated users away from public pages
 * (e.g., login page should redirect to dashboard if already logged in)
 */
export async function redirectIfAuthenticated() {
  const user = await getCurrentUser();

  if (user && !user.blocked) {
    const dashboardPath = getDashboardPath(user.role);
    throw redirect({ to: dashboardPath });
  }

  return {};
}

/**
 * Get the appropriate dashboard path based on user role
 */
export function getDashboardPath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "teacher":
      return "/teacher";
    case "student":
      return "/student";
    default:
      return "/";
  }
}
