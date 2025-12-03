import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  orderBy,
  limit,
  startAfter,
  where,
  serverTimestamp,
  type DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type { AuditLogEntry, CreateAuditLogInput, UserRole } from "@/types";

// ============================================
// Audit Log Service
// ============================================

export interface AuditLogFilters {
  actorId?: string;
  actorRole?: UserRole;
  action?: string;
  targetType?: string;
  targetId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface AuditLogListOptions {
  filters?: AuditLogFilters;
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
}

export interface AuditLogListResult {
  entries: AuditLogEntry[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

/**
 * Create an audit log entry
 */
export async function createAuditLog(
  data: CreateAuditLogInput
): Promise<string> {
  const docRef = doc(collection(db, COLLECTIONS.AUDIT_LOG));

  await setDoc(docRef, {
    ...data,
    timestamp: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Log an action
 */
export async function logAction(
  actor: { id: string; email: string; role: UserRole },
  action: string,
  target: { type: string; id?: string; name?: string },
  meta?: Record<string, unknown>
): Promise<void> {
  const logEntry: CreateAuditLogInput = {
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    targetType: target.type,
    timestamp: new Date(),
  };

  if (target.id) logEntry.targetId = target.id;
  if (target.name) logEntry.targetName = target.name;
  if (meta) logEntry.meta = meta;

  await createAuditLog(logEntry);
}

/**
 * List audit log entries
 */
export async function listAuditLogs(
  options: AuditLogListOptions = {}
): Promise<AuditLogListResult> {
  const { filters = {}, pageSize = 50, lastDoc } = options;

  const constraints = [];

  if (filters.actorId) {
    constraints.push(where("actorId", "==", filters.actorId));
  }

  if (filters.actorRole) {
    constraints.push(where("actorRole", "==", filters.actorRole));
  }

  if (filters.action) {
    constraints.push(where("action", "==", filters.action));
  }

  if (filters.targetType) {
    constraints.push(where("targetType", "==", filters.targetType));
  }

  if (filters.targetId) {
    constraints.push(where("targetId", "==", filters.targetId));
  }

  constraints.push(orderBy("timestamp", "desc"));
  constraints.push(limit(pageSize + 1));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, COLLECTIONS.AUDIT_LOG), ...constraints);
  const snapshot = await getDocs(q);

  const docs = snapshot.docs;
  const hasMore = docs.length > pageSize;
  const entries = docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as AuditLogEntry[];

  return {
    entries,
    lastDoc:
      docs.length > 0 ? docs[Math.min(docs.length - 1, pageSize - 1)] : null,
    hasMore,
  };
}

/**
 * Get recent actions by an actor
 */
export async function getActorRecentActions(
  actorId: string,
  limitCount = 10
): Promise<AuditLogEntry[]> {
  const q = query(
    collection(db, COLLECTIONS.AUDIT_LOG),
    where("actorId", "==", actorId),
    orderBy("timestamp", "desc"),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as AuditLogEntry[];
}

/**
 * Get actions on a target
 */
export async function getTargetActions(
  targetType: string,
  targetId: string
): Promise<AuditLogEntry[]> {
  const q = query(
    collection(db, COLLECTIONS.AUDIT_LOG),
    where("targetType", "==", targetType),
    where("targetId", "==", targetId),
    orderBy("timestamp", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as AuditLogEntry[];
}

// ============================================
// Predefined Action Types
// ============================================

export const AUDIT_ACTIONS = {
  // User actions
  USER_CREATED: "user.created",
  USER_UPDATED: "user.updated",
  USER_DELETED: "user.deleted",
  USER_BLOCKED: "user.blocked",
  USER_UNBLOCKED: "user.unblocked",
  USER_ROLE_CHANGED: "user.role_changed",

  // Course actions
  COURSE_CREATED: "course.created",
  COURSE_UPDATED: "course.updated",
  COURSE_DELETED: "course.deleted",
  COURSE_PUBLISHED: "course.published",
  COURSE_UNPUBLISHED: "course.unpublished",

  // Module actions
  MODULE_CREATED: "module.created",
  MODULE_UPDATED: "module.updated",
  MODULE_DELETED: "module.deleted",

  // Quiz actions
  QUIZ_CREATED: "quiz.created",
  QUIZ_UPDATED: "quiz.updated",
  QUIZ_DELETED: "quiz.deleted",

  // Payment actions
  PAYMENT_COMPLETED: "payment.completed",
  PAYMENT_FAILED: "payment.failed",
  PAYMENT_REFUNDED: "payment.refunded",
  ACCESS_GRANTED: "access.granted",

  // Promotion actions
  PROMOTION_CREATED: "promotion.created",
  PROMOTION_UPDATED: "promotion.updated",
  PROMOTION_DELETED: "promotion.deleted",

  // Subscription actions
  SUBSCRIPTION_CREATED: "subscription.created",
  SUBSCRIPTION_CANCELED: "subscription.canceled",

  // System actions
  SYSTEM_MAINTENANCE: "system.maintenance",
  SETTINGS_UPDATED: "settings.updated",
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
