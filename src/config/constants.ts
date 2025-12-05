// Application Constants
export const APP_NAME = "Softy Education";

// Roles
export const ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// Course Types
export const COURSE_TYPES = {
  FREE: "free",
  PAID: "paid",
  PREVIEW: "preview",
} as const;

export const COURSE_LEVELS = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
} as const;

export const COURSE_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
} as const;

// Content Types
export const CONTENT_TYPES = {
  VIDEO: "video",
  PDF: "pdf",
  EXERCISE: "exercise",
} as const;

// Question Types
export const QUESTION_TYPES = {
  MCQ: "mcq",
  TRUE_FALSE: "true_false",
  SHORT: "short",
} as const;

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: "pending",
  SUCCESS: "success",
  FAILED: "failed",
} as const;

// Discount Types
export const DISCOUNT_TYPES = {
  PERCENTAGE: "percentage",
  FIXED: "fixed",
  FREE: "free",
} as const;

// Subscription Renewal Status
export const RENEWAL_STATUS = {
  NONE: "none",
  AUTO: "auto",
  CANCELED: "canceled",
} as const;

// Categories
export const COURSE_CATEGORIES = [
  "programming",
  "design",
  "business",
  "marketing",
  "photography",
  "music",
  "languages",
  "science",
  "mathematics",
  "health",
  "lifestyle",
  "other",
] as const;

// Categories with labels for UI
export const CATEGORIES = [
  { id: "development", label: "Development" },
  { id: "design", label: "Design" },
  { id: "business", label: "Business" },
  { id: "marketing", label: "Marketing" },
  { id: "data-science", label: "Data Science" },
  { id: "photography", label: "Photography" },
  { id: "music", label: "Music" },
  { id: "languages", label: "Languages" },
  { id: "health", label: "Health & Fitness" },
  { id: "lifestyle", label: "Lifestyle" },
] as const;

// Levels with labels for UI
export const LEVELS = [
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
] as const;

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  ADMIN_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 50,
} as const;

// File Limits
export const FILE_LIMITS = {
  VIDEO_MAX_SIZE: 500 * 1024 * 1024, // 500MB
  PDF_MAX_SIZE: 50 * 1024 * 1024, // 50MB
  IMAGE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  AVATAR_MAX_SIZE: 2 * 1024 * 1024, // 2MB
} as const;

// Routes
export const ROUTES = {
  // Public
  HOME: "/",
  LOGIN: "/login",
  SIGNUP: "/signup",
  FORGOT_PASSWORD: "/forgot-password",
  COURSES: "/courses",
  COURSE_PREVIEW: "/course/$courseId",
  BLOCKED: "/blocked",
  UNAUTHORIZED: "/unauthorized",

  // Student
  STUDENT_DASHBOARD: "/dashboard",
  MY_COURSES: "/my-courses",
  MY_COURSE: "/my-courses/$courseId",
  PROGRESS: "/progress",
  PROFILE: "/profile",
  CART: "/cart",
  CHECKOUT: "/checkout",
  WISHLIST: "/wishlist",

  // Teacher
  TEACHER_DASHBOARD: "/dashboards/teacher",
  TEACHER_COURSES: "/teacher/courses",
  TEACHER_COURSE: "/teacher/courses/$courseId",
  TEACHER_QUIZZES: "/teacher/quizzes",
  TEACHER_ANALYTICS: "/teacher/analytics",

  // Admin
  ADMIN_DASHBOARD: "/dashboards/admin",
  ADMIN_COURSES: "/admin/courses",
  ADMIN_USERS: "/admin/users",
  ADMIN_PAYMENTS: "/admin/payments",
  ADMIN_COMMERCIAL: "/admin/commercial",
  ADMIN_STATISTICS: "/admin/statistics",
  ADMIN_QUIZ_ANALYTICS: "/admin/analytics/quizzes",
  ADMIN_LEARNERS: "/admin/learners",
  ADMIN_AUDIT: "/admin/audit",
} as const;

// Firestore Collections
export const COLLECTIONS = {
  USERS: "users",
  COURSES: "courses",
  MODULES: "modules",
  CONTENTS: "contents",
  QUIZZES: "quizzes",
  QUIZ_RESULTS: "quizResults",
  PROGRESS: "studentProgress",
  PAYMENTS: "payments",
  PROMOTIONS: "promotions",
  SUBSCRIPTION_PLANS: "subscriptionPlans",
  USER_SUBSCRIPTIONS: "userSubscriptions",
  PRICING_OVERRIDES: "pricingOverrides",
  REVIEWS: "reviews",
  AUDIT_LOG: "auditLog",
  CARTS: "carts",
  WISHLISTS: "wishlists",
  CERTIFICATES: "certificates",
} as const;

// Currency
export const DEFAULT_CURRENCY = "TND";
export const CURRENCY_SYMBOL = "د.ت";

// Animation Durations
export const ANIMATION = {
  FAST: 0.15,
  NORMAL: 0.3,
  SLOW: 0.5,
  STAGGER: 0.1,
} as const;
