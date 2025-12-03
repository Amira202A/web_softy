import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  type DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type { User, UpdateUserInput, UserRole } from "@/types";

// ============================================
// User Service
// ============================================

export interface UserFilters {
  role?: UserRole;
  blocked?: boolean;
  search?: string;
}

export interface UserListOptions {
  filters?: UserFilters;
  orderByField?: "createdAt" | "displayName" | "email" | "lastLoginAt";
  orderDirection?: "asc" | "desc";
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
}

export interface UserListResult {
  users: User[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

/**
 * Get a user by ID
 */
export async function getUser(userId: string): Promise<User | null> {
  const docRef = doc(db, COLLECTIONS.USERS, userId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as User;
}

/**
 * List users with filtering and pagination
 */
export async function listUsers(
  options: UserListOptions = {}
): Promise<UserListResult> {
  const {
    filters = {},
    orderByField = "createdAt",
    orderDirection = "desc",
    pageSize = 20,
    lastDoc,
  } = options;

  const constraints = [];

  if (filters.role) {
    constraints.push(where("role", "==", filters.role));
  }

  if (typeof filters.blocked === "boolean") {
    constraints.push(where("blocked", "==", filters.blocked));
  }

  constraints.push(orderBy(orderByField, orderDirection));
  constraints.push(limit(pageSize + 1));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, COLLECTIONS.USERS), ...constraints);
  const snapshot = await getDocs(q);

  let users = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as User[];

  // Client-side search filtering
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    users = users.filter(
      (user) =>
        user.displayName?.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
    );
  }

  const hasMore = users.length > pageSize;
  const resultUsers = users.slice(0, pageSize);

  return {
    users: resultUsers,
    lastDoc:
      snapshot.docs.length > 0
        ? snapshot.docs[Math.min(snapshot.docs.length - 1, pageSize - 1)]
        : null,
    hasMore,
  };
}

/**
 * Get users by role
 */
export async function getUsersByRole(role: UserRole): Promise<User[]> {
  const q = query(
    collection(db, COLLECTIONS.USERS),
    where("role", "==", role),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as User[];
}

/**
 * Update a user
 */
export async function updateUser(
  userId: string,
  data: UpdateUserInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.USERS, userId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Block a user
 */
export async function blockUser(userId: string): Promise<void> {
  await updateUser(userId, { blocked: true });
}

/**
 * Unblock a user
 */
export async function unblockUser(userId: string): Promise<void> {
  await updateUser(userId, { blocked: false });
}

/**
 * Change user role
 */
export async function changeUserRole(
  userId: string,
  newRole: UserRole
): Promise<void> {
  const updateData: UpdateUserInput = {
    role: newRole,
    flags: {
      canCreateCourse: newRole === "teacher" || newRole === "admin",
    },
  };

  await updateUser(userId, updateData);
}

/**
 * Delete a user (soft delete - just blocks and marks as deleted)
 */
export async function softDeleteUser(userId: string): Promise<void> {
  const updateData: UpdateUserInput = {
    blocked: true,
  };

  // Add deleted flag
  (updateData as { flags?: { deleted?: boolean } }).flags = { deleted: true };

  await updateUser(userId, updateData);
}

/**
 * Hard delete a user (use with caution)
 */
export async function deleteUser(userId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.USERS, userId));
}

/**
 * Get user statistics
 */
export async function getUserStats(): Promise<{
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalAdmins: number;
  blockedUsers: number;
}> {
  const usersSnapshot = await getDocs(collection(db, COLLECTIONS.USERS));

  let totalStudents = 0;
  let totalTeachers = 0;
  let totalAdmins = 0;
  let blockedUsers = 0;

  usersSnapshot.docs.forEach((doc) => {
    const user = doc.data() as User;

    switch (user.role) {
      case "student":
        totalStudents++;
        break;
      case "teacher":
        totalTeachers++;
        break;
      case "admin":
        totalAdmins++;
        break;
    }

    if (user.blocked) {
      blockedUsers++;
    }
  });

  return {
    totalUsers: usersSnapshot.size,
    totalStudents,
    totalTeachers,
    totalAdmins,
    blockedUsers,
  };
}

/**
 * Search users by email or name
 */
export async function searchUsers(
  searchQuery: string,
  limitCount = 10
): Promise<User[]> {
  // Firestore doesn't support full-text search, so we fetch and filter client-side
  const q = query(
    collection(db, COLLECTIONS.USERS),
    orderBy("displayName"),
    limit(100)
  );

  const snapshot = await getDocs(q);
  const searchLower = searchQuery.toLowerCase();

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as User)
    .filter(
      (user) =>
        user.displayName?.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
    )
    .slice(0, limitCount);
}
