import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  increment,
  type DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  Course,
  CreateCourseInput,
  UpdateCourseInput,
  CourseLevel,
  CourseType,
  CourseStatus,
} from "@/types";

// ============================================
// Course Service
// ============================================

export interface CourseFilters {
  category?: string;
  level?: CourseLevel;
  type?: CourseType;
  status?: CourseStatus;
  teacherId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface CourseListOptions {
  filters?: CourseFilters;
  orderByField?:
    | "createdAt"
    | "title"
    | "price"
    | "enrollmentCount"
    | "ratingAvg";
  orderDirection?: "asc" | "desc";
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
}

export interface CourseListResult {
  courses: Course[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

/**
 * Get a single course by ID
 */
export async function getCourse(courseId: string): Promise<Course | null> {
  const docRef = doc(db, COLLECTIONS.COURSES, courseId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Course;
}

/**
 * List courses with filtering and pagination
 */
export async function listCourses(
  options: CourseListOptions = {}
): Promise<CourseListResult> {
  const {
    filters = {},
    orderByField = "createdAt",
    orderDirection = "desc",
    pageSize = 12,
    lastDoc,
  } = options;

  const constraints = [];

  // Apply filters
  if (filters.category) {
    constraints.push(where("category", "==", filters.category));
  }

  if (filters.level) {
    constraints.push(where("level", "==", filters.level));
  }

  if (filters.type) {
    constraints.push(where("type", "==", filters.type));
  }

  if (filters.status) {
    constraints.push(where("status", "==", filters.status));
  }

  if (filters.teacherId) {
    constraints.push(where("teacherId", "==", filters.teacherId));
  }

  // Ordering
  constraints.push(orderBy(orderByField, orderDirection));

  // Pagination
  constraints.push(limit(pageSize + 1));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, COLLECTIONS.COURSES), ...constraints);
  const snapshot = await getDocs(q);

  const docs = snapshot.docs;
  const hasMore = docs.length > pageSize;
  const courses = docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Course[];

  return {
    courses,
    lastDoc:
      docs.length > 0 ? docs[Math.min(docs.length - 1, pageSize - 1)] : null,
    hasMore,
  };
}

/**
 * Get published courses for public catalog
 */
export async function getPublishedCourses(
  options: Omit<CourseListOptions, "filters"> & {
    filters?: Omit<CourseFilters, "status">;
  } = {}
): Promise<CourseListResult> {
  return listCourses({
    ...options,
    filters: {
      ...options.filters,
      status: "published",
    },
  });
}

/**
 * Get courses by teacher
 */
export async function getTeacherCourses(
  teacherId: string,
  options: Omit<CourseListOptions, "filters"> = {}
): Promise<CourseListResult> {
  return listCourses({
    ...options,
    filters: { teacherId },
  });
}

/**
 * Search courses by title or description
 */
export async function searchCourses(
  searchQuery: string,
  options: CourseListOptions = {}
): Promise<Course[]> {
  // Note: Full-text search requires Algolia or similar
  // This is a basic prefix search on title
  const q = query(
    collection(db, COLLECTIONS.COURSES),
    where("status", "==", "published"),
    orderBy("title"),
    limit(options.pageSize ?? 20)
  );

  const snapshot = await getDocs(q);
  const searchLower = searchQuery.toLowerCase();

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as Course)
    .filter(
      (course) =>
        course.title.toLowerCase().includes(searchLower) ||
        course.description?.toLowerCase().includes(searchLower) ||
        course.tags?.some((tag) => tag.toLowerCase().includes(searchLower))
    );
}

/**
 * Create a new course
 */
export async function createCourse(
  data: CreateCourseInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.COURSES, customId)
    : doc(collection(db, COLLECTIONS.COURSES));

  await setDoc(docRef, {
    ...data,
    moduleIds: data.moduleIds ?? [],
    enrollmentCount: 0,
    ratingAvg: 0,
    ratingCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update a course
 */
export async function updateCourse(
  courseId: string,
  data: UpdateCourseInput
): Promise<void> {
  const docRef = doc(db, COLLECTIONS.COURSES, courseId);

  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a course
 */
export async function deleteCourse(courseId: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.COURSES, courseId);
  await deleteDoc(docRef);
}

/**
 * Publish a course
 */
export async function publishCourse(courseId: string): Promise<void> {
  await updateCourse(courseId, { status: "published" });
}

/**
 * Unpublish a course
 */
export async function unpublishCourse(courseId: string): Promise<void> {
  await updateCourse(courseId, { status: "draft" });
}

/**
 * Increment enrollment count
 */
export async function incrementEnrollment(courseId: string): Promise<void> {
  const docRef = doc(db, COLLECTIONS.COURSES, courseId);
  await updateDoc(docRef, {
    enrollmentCount: increment(1),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Update course rating
 */
export async function updateCourseRating(
  courseId: string,
  newRating: number,
  isNew: boolean
): Promise<void> {
  const course = await getCourse(courseId);
  if (!course) return;

  const currentCount = course.ratingCount ?? 0;
  const currentAvg = course.ratingAvg ?? 0;

  let newAvg: number;
  let newCount: number;

  if (isNew) {
    newCount = currentCount + 1;
    newAvg = (currentAvg * currentCount + newRating) / newCount;
  } else {
    // Update existing - would need old rating value for accurate calc
    newCount = currentCount;
    newAvg = currentAvg; // Simplified
  }

  await updateDoc(doc(db, COLLECTIONS.COURSES, courseId), {
    ratingAvg: Math.round(newAvg * 10) / 10,
    ratingCount: newCount,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Get course categories with counts
 */
export async function getCourseCategories(): Promise<
  Array<{ category: string; count: number }>
> {
  const q = query(
    collection(db, COLLECTIONS.COURSES),
    where("status", "==", "published")
  );

  const snapshot = await getDocs(q);
  const categoryCounts = new Map<string, number>();

  snapshot.docs.forEach((doc) => {
    const category = doc.data().category as string;
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  });

  return Array.from(categoryCounts.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}
