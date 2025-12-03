import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes (formerly cacheTime)
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof Error && error.message.includes("404")) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// ============================================
// Query Key Factory
// ============================================

export const queryKeys = {
  // Auth
  auth: {
    user: ["auth", "user"] as const,
    session: ["auth", "session"] as const,
  },

  // Users
  users: {
    all: ["users"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["users", "list", filters] as const,
    detail: (id: string) => ["users", "detail", id] as const,
    profile: (id: string) => ["users", "profile", id] as const,
  },

  // Courses
  courses: {
    all: ["courses"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["courses", "list", filters] as const,
    detail: (id: string) => ["courses", "detail", id] as const,
    byTeacher: (teacherId: string) =>
      ["courses", "teacher", teacherId] as const,
    search: (query: string) => ["courses", "search", query] as const,
    enrolled: (userId: string) => ["courses", "enrolled", userId] as const,
  },

  // Modules
  modules: {
    all: ["modules"] as const,
    byCourse: (courseId: string) => ["modules", "course", courseId] as const,
    detail: (id: string) => ["modules", "detail", id] as const,
  },

  // Contents
  contents: {
    all: ["contents"] as const,
    byModule: (moduleId: string) => ["contents", "module", moduleId] as const,
    detail: (id: string) => ["contents", "detail", id] as const,
  },

  // Quizzes
  quizzes: {
    all: ["quizzes"] as const,
    byCourse: (courseId: string) => ["quizzes", "course", courseId] as const,
    byModule: (moduleId: string) => ["quizzes", "module", moduleId] as const,
    detail: (id: string) => ["quizzes", "detail", id] as const,
  },

  // Quiz Results
  quizResults: {
    all: ["quizResults"] as const,
    byUser: (userId: string) => ["quizResults", "user", userId] as const,
    byQuiz: (quizId: string) => ["quizResults", "quiz", quizId] as const,
    detail: (id: string) => ["quizResults", "detail", id] as const,
    userQuiz: (userId: string, quizId: string) =>
      ["quizResults", "user-quiz", userId, quizId] as const,
  },

  // Progress
  progress: {
    all: ["progress"] as const,
    byUser: (userId: string) => ["progress", "user", userId] as const,
    byCourse: (userId: string, courseId: string) =>
      ["progress", userId, courseId] as const,
  },

  // Payments
  payments: {
    all: ["payments"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["payments", "list", filters] as const,
    byUser: (userId: string) => ["payments", "user", userId] as const,
    detail: (id: string) => ["payments", "detail", id] as const,
  },

  // Cart
  cart: {
    user: (userId: string) => ["cart", userId] as const,
  },

  // Wishlist
  wishlist: {
    user: (userId: string) => ["wishlist", userId] as const,
  },

  // Promotions
  promotions: {
    all: ["promotions"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["promotions", "list", filters] as const,
    detail: (id: string) => ["promotions", "detail", id] as const,
    byCode: (code: string) => ["promotions", "code", code] as const,
    active: ["promotions", "active"] as const,
  },

  // Subscriptions
  subscriptions: {
    plans: ["subscriptions", "plans"] as const,
    planDetail: (id: string) => ["subscriptions", "plans", id] as const,
    userSubscription: (userId: string) =>
      ["subscriptions", "user", userId] as const,
  },

  // Reviews
  reviews: {
    all: ["reviews"] as const,
    byCourse: (courseId: string) => ["reviews", "course", courseId] as const,
    byUser: (userId: string) => ["reviews", "user", userId] as const,
    detail: (id: string) => ["reviews", "detail", id] as const,
  },

  // Analytics
  analytics: {
    courseStats: (courseId: string) =>
      ["analytics", "course", courseId] as const,
    teacherStats: (teacherId: string) =>
      ["analytics", "teacher", teacherId] as const,
    adminStats: ["analytics", "admin"] as const,
    sales: (period?: string) => ["analytics", "sales", period] as const,
    quizStats: (quizId: string) => ["analytics", "quiz", quizId] as const,
  },

  // Audit Log
  auditLog: {
    all: ["auditLog"] as const,
    list: (filters?: Record<string, unknown>) =>
      ["auditLog", "list", filters] as const,
  },

  // Certificates
  certificates: {
    byUser: (userId: string) => ["certificates", "user", userId] as const,
    byCourse: (userId: string, courseId: string) =>
      ["certificates", userId, courseId] as const,
  },
} as const;

// ============================================
// Invalidation Helpers
// ============================================

export function invalidateCourses() {
  return queryClient.invalidateQueries({ queryKey: queryKeys.courses.all });
}

export function invalidateUserCourses(userId: string) {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: queryKeys.courses.enrolled(userId),
    }),
    queryClient.invalidateQueries({
      queryKey: queryKeys.progress.byUser(userId),
    }),
  ]);
}

export function invalidateModules(courseId: string) {
  return queryClient.invalidateQueries({
    queryKey: queryKeys.modules.byCourse(courseId),
  });
}

export function invalidateCart(userId: string) {
  return queryClient.invalidateQueries({
    queryKey: queryKeys.cart.user(userId),
  });
}

export function invalidateProgress(userId: string, courseId: string) {
  return queryClient.invalidateQueries({
    queryKey: queryKeys.progress.byCourse(userId, courseId),
  });
}
