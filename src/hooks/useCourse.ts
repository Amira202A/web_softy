import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/query/queryClient";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import {
  getCourse,
  listCourses,
  getPublishedCourses,
  getTeacherCourses,
  searchCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  unpublishCourse,
  type CourseListOptions,
} from "@/features/courses";
import type {
  CreateCourseInput,
  UpdateCourseInput,
  Course,
  Payment,
  StudentCourseProgress,
  FirestoreTimestamp,
} from "@/types";

// Helper to convert FirestoreTimestamp to Date
function toDate(timestamp: FirestoreTimestamp | undefined): Date | null {
  if (!timestamp) return null;
  if (timestamp instanceof Date) return timestamp;
  if (
    typeof timestamp === "object" &&
    "toDate" in timestamp &&
    typeof timestamp.toDate === "function"
  ) {
    return timestamp.toDate();
  }
  if (typeof timestamp === "object" && "seconds" in timestamp) {
    return new Date(timestamp.seconds * 1000);
  }
  return null;
}

// ============================================
// Course Queries
// ============================================

/**
 * Hook to fetch a single course
 */
export function useCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.detail(courseId ?? ""),
    queryFn: () => getCourse(courseId!),
    enabled: !!courseId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: "always",
  });
}

/**
 * Hook to fetch courses with filters
 */
export function useCourses(options: CourseListOptions = {}) {
  return useQuery({
    queryKey: queryKeys.courses.list(
      options.filters as Record<string, unknown> | undefined
    ),
    queryFn: () => listCourses(options),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to fetch published courses (for public catalog)
 */
export function usePublishedCourses(
  options: Omit<CourseListOptions, "filters"> = {}
) {
  return useQuery({
    queryKey: queryKeys.courses.list({ status: "published", ...options }),
    queryFn: () => getPublishedCourses(options),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to fetch courses by teacher
 */
export function useTeacherCourses(teacherId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.byTeacher(teacherId ?? ""),
    queryFn: () => getTeacherCourses(teacherId!),
    enabled: !!teacherId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to search courses
 */
export function useCourseSearch(searchQuery: string) {
  return useQuery({
    queryKey: queryKeys.courses.search(searchQuery),
    queryFn: () => searchCourses(searchQuery),
    enabled: searchQuery.length >= 2,
    staleTime: 1000 * 60 * 1,
  });
}

// ============================================
// Course Mutations
// ============================================

/**
 * Hook to create a course
 */
export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCourseInput) => createCourse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    },
  });
}

/**
 * Hook to update a course
 */
export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      courseId,
      data,
    }: {
      courseId: string;
      data: UpdateCourseInput;
    }) => updateCourse(courseId, data),
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.courses.detail(courseId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    },
  });
}

/**
 * Hook to delete a course
 */
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => deleteCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    },
  });
}

/**
 * Hook to publish a course
 */
export function usePublishCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => publishCourse(courseId),
    onSuccess: (_, courseId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.courses.detail(courseId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    },
  });
}

/**
 * Hook to unpublish a course
 */
export function useUnpublishCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => unpublishCourse(courseId),
    onSuccess: (_, courseId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.courses.detail(courseId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
    },
  });
}

// ============================================
// Utility Hooks
// ============================================

/**
 * Hook to prefetch a course
 */
export function usePrefetchCourse() {
  const queryClient = useQueryClient();

  return (courseId: string) => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.courses.detail(courseId),
      queryFn: () => getCourse(courseId),
      staleTime: 1000 * 60 * 5,
    });
  };
}

// ============================================
// Student Enrolled Courses
// ============================================

export interface EnrolledCourse extends Course {
  progress: StudentCourseProgress | null;
  enrolledAt: Date;
}

/**
 * Hook to fetch student's enrolled courses with progress
 */
export function useEnrolledCourses(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.courses.enrolled(userId ?? ""),
    queryFn: async (): Promise<EnrolledCourse[]> => {
      if (!userId) return [];

      // Get successful payments for this user
      const paymentsQuery = query(
        collection(db, COLLECTIONS.PAYMENTS),
        where("userId", "==", userId),
        where("status", "==", "success"),
        orderBy("createdAt", "desc")
      );
      const paymentsSnapshot = await getDocs(paymentsQuery);

      // Extract unique courseIds with their enrollment dates
      const courseEnrollments = new Map<string, Date>();
      paymentsSnapshot.docs.forEach((paymentDoc) => {
        const payment = paymentDoc.data() as Payment;
        const enrolledAt =
          toDate(payment.completedAt) ||
          toDate(payment.createdAt) ||
          new Date();
        payment.courseIds.forEach((courseId) => {
          if (!courseEnrollments.has(courseId)) {
            courseEnrollments.set(courseId, enrolledAt);
          }
        });
      });

      if (courseEnrollments.size === 0) return [];

      // Fetch course details and progress for each enrolled course
      const enrolledCourses = await Promise.all(
        Array.from(courseEnrollments.entries()).map(
          async ([courseId, enrolledAt]) => {
            // Get course details
            const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
            const courseSnap = await getDoc(courseRef);

            if (!courseSnap.exists()) return null;

            const course = {
              id: courseSnap.id,
              ...courseSnap.data(),
            } as Course;

            // Get progress for this course
            const progressRef = doc(
              db,
              COLLECTIONS.PROGRESS,
              `${userId}_${courseId}`
            );
            const progressSnap = await getDoc(progressRef);

            const progress = progressSnap.exists()
              ? ({
                  id: progressSnap.id,
                  ...progressSnap.data(),
                } as StudentCourseProgress)
              : null;

              console.log({
                course,
                progress
              }, "use Courses")

            return {
              ...course,
              progress,
              enrolledAt,
            } as EnrolledCourse;
          }
        )
      );

      // Filter out null courses and sort by last accessed or enrolled date
      return enrolledCourses
        .filter((c): c is EnrolledCourse => c !== null)
        .sort((a, b) => {
          const aDate = toDate(a.progress?.lastAccessedAt) || a.enrolledAt;
          const bDate = toDate(b.progress?.lastAccessedAt) || b.enrolledAt;
          return bDate.getTime() - aDate.getTime();
        });
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Interface for teacher student data
 */
export interface TeacherStudent {
  userId: string;
  userEmail: string;
  enrolledCourses: Array<{
    courseId: string;
    courseTitle: string;
    enrolledAt: Date;
    progress?: number;
  }>;
  totalSpent: number;
  lastEnrolledAt: Date;
}

/**
 * Hook to get students enrolled in a teacher's courses
 */
export function useTeacherStudents(teacherId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.courses.byTeacher(teacherId ?? ""), "students"],
    queryFn: async (): Promise<TeacherStudent[]> => {
      if (!teacherId) return [];

      // First, get all of the teacher's courses
      const coursesQuery = query(
        collection(db, COLLECTIONS.COURSES),
        where("teacherId", "==", teacherId)
      );
      const coursesSnapshot = await getDocs(coursesQuery);

      if (coursesSnapshot.empty) return [];

      const teacherCourseIds = coursesSnapshot.docs.map((d) => d.id);
      const courseMap = new Map<string, string>();
      coursesSnapshot.docs.forEach((d) => {
        const data = d.data();
        courseMap.set(d.id, data.title || "Untitled Course");
      });

      // Get all successful payments
      const paymentsQuery = query(
        collection(db, COLLECTIONS.PAYMENTS),
        where("status", "==", "success"),
        orderBy("createdAt", "desc")
      );
      const paymentsSnapshot = await getDocs(paymentsQuery);

      // Build student data from payments
      const studentMap = new Map<string, TeacherStudent>();

      for (const paymentDoc of paymentsSnapshot.docs) {
        const payment = paymentDoc.data() as Payment;

        // Check if payment includes any of teacher's courses
        const matchingCourseIds = payment.courseIds.filter((cid) =>
          teacherCourseIds.includes(cid)
        );

        if (matchingCourseIds.length === 0) continue;

        const enrolledAt =
          toDate(payment.completedAt) ||
          toDate(payment.createdAt) ||
          new Date();

        const existing = studentMap.get(payment.userId);

        if (existing) {
          // Add new enrollments to existing student
          for (const courseId of matchingCourseIds) {
            const alreadyEnrolled = existing.enrolledCourses.some(
              (ec) => ec.courseId === courseId
            );
            if (!alreadyEnrolled) {
              existing.enrolledCourses.push({
                courseId,
                courseTitle: courseMap.get(courseId) || "Unknown Course",
                enrolledAt,
              });
            }
          }
          existing.totalSpent += payment.amount;
          if (enrolledAt > existing.lastEnrolledAt) {
            existing.lastEnrolledAt = enrolledAt;
          }
        } else {
          // Create new student entry
          studentMap.set(payment.userId, {
            userId: payment.userId,
            userEmail: payment.userEmail,
            enrolledCourses: matchingCourseIds.map((courseId) => ({
              courseId,
              courseTitle: courseMap.get(courseId) || "Unknown Course",
              enrolledAt,
            })),
            totalSpent: payment.amount,
            lastEnrolledAt: enrolledAt,
          });
        }
      }

      // Get progress for each student's courses
      const students = Array.from(studentMap.values());

      await Promise.all(
        students.map(async (student) => {
          await Promise.all(
            student.enrolledCourses.map(async (enrollment) => {
              const progressRef = doc(
                db,
                COLLECTIONS.PROGRESS,
                `${student.userId}_${enrollment.courseId}`
              );
              const progressSnap = await getDoc(progressRef);
              if (progressSnap.exists()) {
                const progressData =
                  progressSnap.data() as StudentCourseProgress;
                enrollment.progress = progressData.percentComplete || 0;
              }
            })
          );
        })
      );

      // Sort by last enrolled date
      return students.sort(
        (a, b) => b.lastEnrolledAt.getTime() - a.lastEnrolledAt.getTime()
      );
    },
    enabled: !!teacherId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Interface for course analytics data
 */
export interface CourseAnalyticsData {
  totalEnrolled: number;
  completedCount: number;
  averageProgress: number;
  completionRate: number;
  totalRevenue: number;
  recentEnrollments: number;
}

/**
 * Hook to get course analytics
 */
export function useCourseAnalytics(courseId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.courses.detail(courseId ?? ""), "analytics"],
    queryFn: async (): Promise<CourseAnalyticsData> => {
      if (!courseId) {
        return {
          totalEnrolled: 0,
          completedCount: 0,
          averageProgress: 0,
          completionRate: 0,
          totalRevenue: 0,
          recentEnrollments: 0,
        };
      }

      // Get course details for price
      const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
      const courseSnap = await getDoc(courseRef);
      const course = courseSnap.exists() ? (courseSnap.data() as Course) : null;

      // Get all progress records for this course
      const progressQuery = query(
        collection(db, COLLECTIONS.PROGRESS),
        where("courseId", "==", courseId)
      );
      const progressSnapshot = await getDocs(progressQuery);
      const progressRecords = progressSnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as StudentCourseProgress[];

      // Calculate basic stats
      const totalEnrolled = progressRecords.length;
      const completedCount = progressRecords.filter(
        (p) => p.percentComplete === 100
      ).length;
      const averageProgress =
        totalEnrolled > 0
          ? Math.round(
              progressRecords.reduce(
                (sum, p) => sum + (p.percentComplete || 0),
                0
              ) / totalEnrolled
            )
          : 0;
      const completionRate =
        totalEnrolled > 0
          ? Math.round((completedCount / totalEnrolled) * 100)
          : 0;

      // Get recent enrollments (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentEnrollments = progressRecords.filter((p) => {
        const enrolledAt = toDate(p.createdAt);
        return enrolledAt && enrolledAt >= thirtyDaysAgo;
      }).length; // Calculate revenue from successful payments containing this course
      const paymentsQuery = query(
        collection(db, COLLECTIONS.PAYMENTS),
        where("status", "==", "success")
      );
      const paymentsSnapshot = await getDocs(paymentsQuery);
      let totalRevenue = 0;
      paymentsSnapshot.docs.forEach((paymentDoc) => {
        const payment = paymentDoc.data() as Payment;
        if (payment.courseIds.includes(courseId)) {
          // If payment includes multiple courses, estimate this course's share
          const courseShare =
            course?.price || payment.amount / payment.courseIds.length;
          totalRevenue += courseShare;
        }
      });

      return {
        totalEnrolled,
        completedCount,
        averageProgress,
        completionRate,
        totalRevenue,
        recentEnrollments,
      };
    },
    enabled: !!courseId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
