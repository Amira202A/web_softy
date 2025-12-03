import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  StudentCourseProgress,
  CreateProgressInput,
  UpdateProgressInput,
} from "@/types";

// ============================================
// Progress Service
// ============================================

/**
 * Get progress for a user and course
 */
export async function getProgress(
  userId: string,
  courseId: string
): Promise<StudentCourseProgress | null> {
  const q = query(
    collection(db, COLLECTIONS.PROGRESS),
    where("userId", "==", userId),
    where("courseId", "==", courseId)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as StudentCourseProgress;
}

/**
 * Get all progress records for a user
 */
export async function getUserProgress(
  userId: string
): Promise<StudentCourseProgress[]> {
  const q = query(
    collection(db, COLLECTIONS.PROGRESS),
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as StudentCourseProgress[];
}

/**
 * Get progress records for a course (for analytics)
 */
export async function getCourseProgress(
  courseId: string
): Promise<StudentCourseProgress[]> {
  const q = query(
    collection(db, COLLECTIONS.PROGRESS),
    where("courseId", "==", courseId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as StudentCourseProgress[];
}

/**
 * Initialize progress for a course enrollment
 */
export async function initializeProgress(
  userId: string,
  courseId: string
): Promise<string> {
  // Check if progress already exists
  const existing = await getProgress(userId, courseId);
  if (existing) {
    return existing.id;
  }

  const docRef = doc(collection(db, COLLECTIONS.PROGRESS));

  const progressData: Omit<CreateProgressInput, "createdAt" | "updatedAt"> = {
    userId,
    courseId,
    completedModuleIds: [],
    completedContentIds: [],
    percentComplete: 0,
    certificateIssued: false,
    lastAccessedAt: new Date(),
  };

  await setDoc(docRef, {
    ...progressData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastAccessedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update progress
 */
export async function updateProgress(
  progressId: string,
  data: UpdateProgressInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.PROGRESS, progressId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Mark content as completed
 */
export async function markContentComplete(
  userId: string,
  courseId: string,
  contentId: string,
  totalContentCount: number
): Promise<void> {
  let progress = await getProgress(userId, courseId);

  if (!progress) {
    const progressId = await initializeProgress(userId, courseId);
    progress = await getProgress(userId, courseId);
    if (!progress) throw new Error("Failed to initialize progress");
    progress.id = progressId;
  }

  // Skip if already completed
  if (progress.completedContentIds.includes(contentId)) {
    return;
  }

  const newCompletedIds = [...progress.completedContentIds, contentId];
  const percentComplete = Math.round(
    (newCompletedIds.length / totalContentCount) * 100
  );

  await updateDoc(doc(db, COLLECTIONS.PROGRESS, progress.id), {
    completedContentIds: arrayUnion(contentId),
    percentComplete,
    lastAccessedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Mark module as completed
 */
export async function markModuleComplete(
  userId: string,
  courseId: string,
  moduleId: string,
  totalModuleCount: number
): Promise<void> {
  let progress = await getProgress(userId, courseId);

  if (!progress) {
    const progressId = await initializeProgress(userId, courseId);
    progress = await getProgress(userId, courseId);
    if (!progress) throw new Error("Failed to initialize progress");
    progress.id = progressId;
  }

  // Skip if already completed
  if (progress.completedModuleIds.includes(moduleId)) {
    return;
  }

  const newCompletedIds = [...progress.completedModuleIds, moduleId];
  const percentComplete = Math.round(
    (newCompletedIds.length / totalModuleCount) * 100
  );

  await updateDoc(doc(db, COLLECTIONS.PROGRESS, progress.id), {
    completedModuleIds: arrayUnion(moduleId),
    percentComplete,
    lastAccessedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Update current position in course
 */
export async function updateCurrentPosition(
  userId: string,
  courseId: string,
  moduleId: string,
  contentId?: string
): Promise<void> {
  let progress = await getProgress(userId, courseId);

  if (!progress) {
    const progressId = await initializeProgress(userId, courseId);
    progress = { id: progressId } as StudentCourseProgress;
  }

  await updateDoc(doc(db, COLLECTIONS.PROGRESS, progress.id), {
    currentModuleId: moduleId,
    ...(contentId && { currentContentId: contentId }),
    lastAccessedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Issue certificate
 */
export async function issueCertificate(
  userId: string,
  courseId: string,
  certificateId: string
): Promise<void> {
  const progress = await getProgress(userId, courseId);

  if (!progress) {
    throw new Error("Progress not found");
  }

  await updateDoc(doc(db, COLLECTIONS.PROGRESS, progress.id), {
    certificateIssued: true,
    certificateId,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Calculate course completion statistics
 */
export async function getCourseCompletionStats(courseId: string): Promise<{
  totalEnrolled: number;
  completedCount: number;
  averageProgress: number;
  completionRate: number;
}> {
  const progressRecords = await getCourseProgress(courseId);

  if (progressRecords.length === 0) {
    return {
      totalEnrolled: 0,
      completedCount: 0,
      averageProgress: 0,
      completionRate: 0,
    };
  }

  const totalEnrolled = progressRecords.length;
  const completedCount = progressRecords.filter(
    (p) => p.percentComplete === 100
  ).length;
  const averageProgress = Math.round(
    progressRecords.reduce((sum, p) => sum + p.percentComplete, 0) /
      totalEnrolled
  );
  const completionRate = Math.round((completedCount / totalEnrolled) * 100);

  return {
    totalEnrolled,
    completedCount,
    averageProgress,
    completionRate,
  };
}

/**
 * Get enrolled course IDs for a user
 */
export async function getEnrolledCourseIds(userId: string): Promise<string[]> {
  const progressRecords = await getUserProgress(userId);
  return progressRecords.map((p) => p.courseId);
}
