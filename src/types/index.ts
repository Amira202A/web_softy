import type { Timestamp } from "firebase/firestore";

// ============================================
// Base Types
// ============================================

export type FirestoreTimestamp = Timestamp | Date;

export interface BaseDocument {
  id: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

// ============================================
// User
// ============================================

export type UserRole = "student" | "teacher" | "admin";

export interface UserContacts {
  phone?: string;
  website?: string;
  linkedin?: string;
  twitter?: string;
}

export interface UserFlags {
  canCreateCourse?: boolean;
  canReview?: boolean;
  canMessage?: boolean;
  emailVerified?: boolean;
  forcePasswordReset?: boolean;
}

export interface User extends BaseDocument {
  role: UserRole;
  email: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  skills?: string[];
  contacts?: UserContacts;
  blocked: boolean;
  flags?: UserFlags;
  lastLoginAt?: FirestoreTimestamp;
}

export type CreateUserInput = Omit<User, "id" | "createdAt" | "updatedAt">;
export type UpdateUserInput = Partial<
  Omit<User, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Course
// ============================================

export type CourseType = "free" | "paid" | "preview";
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CourseStatus = "draft" | "pending" | "published";

export interface Course extends BaseDocument {
  title: string;
  description: string;
  level: CourseLevel;
  category: string;
  type: CourseType;
  price?: number;
  status: CourseStatus;
  teacherId: string;
  teacherName?: string;
  moduleIds: string[];
  thumbnailUrl?: string;
  previewVideoUrl?: string;
  ratingAvg?: number;
  ratingCount?: number;
  enrollmentCount?: number;
  tags?: string[];
}

export type CreateCourseInput = Omit<
  Course,
  | "id"
  | "createdAt"
  | "updatedAt"
  | "ratingAvg"
  | "ratingCount"
  | "enrollmentCount"
>;
export type UpdateCourseInput = Partial<
  Omit<Course, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Module
// ============================================

export interface Module extends BaseDocument {
  courseId: string;
  title: string;
  description?: string;
  order: number;
  contentIds: string[];
  quizId?: string;
  durationMinutes?: number;
}

export type CreateModuleInput = Omit<Module, "id" | "createdAt" | "updatedAt">;
export type UpdateModuleInput = Partial<
  Omit<Module, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Content
// ============================================

export type ContentType = "video" | "pdf" | "exercise";

export interface ContentMeta {
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  pageCount?: number;
  exerciseType?: string;
  [key: string]: unknown;
}

export interface Content extends BaseDocument {
  moduleId: string;
  type: ContentType;
  title: string;
  storagePath: string;
  downloadUrl?: string;
  durationSeconds?: number;
  order: number;
  meta?: ContentMeta;
}

export type CreateContentInput = Omit<
  Content,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateContentInput = Partial<
  Omit<Content, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Quiz
// ============================================

export type QuestionType = "mcq" | "true_false" | "short";

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string | string[];
  points: number;
  explanation?: string;
  order: number;
}

export interface Quiz extends BaseDocument {
  moduleId: string;
  courseId: string;
  title: string;
  description?: string;
  passingScore: number;
  timeLimitSeconds?: number;
  questions: Question[];
  showCorrections: boolean;
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
}

export type CreateQuizInput = Omit<Quiz, "id" | "createdAt" | "updatedAt">;
export type UpdateQuizInput = Partial<
  Omit<Quiz, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Quiz Result
// ============================================

export interface QuizAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect?: boolean;
  pointsEarned?: number;
}

export interface QuizResult extends BaseDocument {
  quizId: string;
  moduleId: string;
  courseId: string;
  userId: string;
  answers: QuizAnswer[];
  score: number;
  maxScore: number;
  percentageScore: number;
  passed: boolean;
  timeSpentSeconds?: number;
  submittedAt: FirestoreTimestamp;
}

export type CreateQuizResultInput = Omit<
  QuizResult,
  "id" | "createdAt" | "updatedAt"
>;

// ============================================
// Student Progress
// ============================================

export interface StudentCourseProgress extends BaseDocument {
  userId: string;
  courseId: string;
  completedModuleIds: string[];
  completedContentIds: string[];
  currentModuleId?: string;
  currentContentId?: string;
  percentComplete: number;
  certificateIssued: boolean;
  certificateId?: string;
  lastAccessedAt: FirestoreTimestamp;
}

export type CreateProgressInput = Omit<
  StudentCourseProgress,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateProgressInput = Partial<
  Omit<StudentCourseProgress, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Certificate
// ============================================

export interface Certificate extends BaseDocument {
  userId: string;
  courseId: string;
  courseName: string;
  userName: string;
  uniqueHash: string;
  storagePath: string;
  downloadUrl: string;
  issuedAt: FirestoreTimestamp;
}

export type CreateCertificateInput = Omit<
  Certificate,
  "id" | "createdAt" | "updatedAt"
>;

// ============================================
// Payment
// ============================================

export type PaymentStatus = "pending" | "success" | "failed" | "cancelled";

export interface Payment extends BaseDocument {
  userId: string;
  userEmail: string;
  courseIds: string[];
  amount: number;
  originalAmount?: number;
  discountAmount?: number;
  currency: string;
  status: PaymentStatus;
  providerRef?: string;
  promotionId?: string;
  promotionCode?: string;
  rawResponse?: Record<string, unknown>;
  failureReason?: string;
  completedAt?: FirestoreTimestamp;
}

export type CreatePaymentInput = Omit<
  Payment,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdatePaymentInput = Partial<
  Omit<Payment, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Promotion
// ============================================

export type DiscountType = "percentage" | "fixed" | "free";
export type PromotionScope = "all" | "paid" | "specific";

export interface Promotion extends BaseDocument {
  code?: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue?: number;
  appliesTo: PromotionScope;
  courseIds?: string[];
  usageLimit?: number;
  usedCount: number;
  startDate: FirestoreTimestamp;
  endDate: FirestoreTimestamp;
  active: boolean;
}

export type CreatePromotionInput = Omit<
  Promotion,
  "id" | "createdAt" | "updatedAt" | "usedCount"
>;
export type UpdatePromotionInput = Partial<
  Omit<Promotion, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Subscription Plan
// ============================================

export interface SubscriptionPlan extends BaseDocument {
  name: string;
  description?: string;
  price: number;
  currency: string;
  durationDays: number;
  features: string[];
  maxCourses?: number;
  isPopular?: boolean;
  active: boolean;
  order: number;
}

export type CreateSubscriptionPlanInput = Omit<
  SubscriptionPlan,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateSubscriptionPlanInput = Partial<
  Omit<SubscriptionPlan, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// User Subscription
// ============================================

export type RenewalStatus = "none" | "auto" | "canceled";

export interface UserSubscription extends BaseDocument {
  userId: string;
  planId: string;
  planName: string;
  startDate: FirestoreTimestamp;
  endDate: FirestoreTimestamp;
  active: boolean;
  renewalStatus: RenewalStatus;
  paymentId?: string;
}

export type CreateUserSubscriptionInput = Omit<
  UserSubscription,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdateUserSubscriptionInput = Partial<
  Omit<UserSubscription, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Course Pricing Override
// ============================================

export interface CoursePricingOverride extends BaseDocument {
  courseId: string;
  courseName: string;
  originalPrice: number;
  overridePrice: number;
  active: boolean;
  reason?: string;
  expiresAt?: FirestoreTimestamp;
}

export type CreatePricingOverrideInput = Omit<
  CoursePricingOverride,
  "id" | "createdAt" | "updatedAt"
>;
export type UpdatePricingOverrideInput = Partial<
  Omit<CoursePricingOverride, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Review
// ============================================

export interface Review extends BaseDocument {
  courseId: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string;
  rating: number;
  comment?: string;
  helpful?: number;
  reported?: boolean;
}

export type CreateReviewInput = Omit<
  Review,
  "id" | "createdAt" | "updatedAt" | "helpful" | "reported"
>;
export type UpdateReviewInput = Partial<
  Omit<Review, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Audit Log
// ============================================

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  targetType: string;
  targetId?: string;
  targetName?: string;
  meta?: Record<string, unknown>;
  timestamp: FirestoreTimestamp;
  ipAddress?: string;
}

export type CreateAuditLogInput = Omit<AuditLogEntry, "id">;

// ============================================
// Cart
// ============================================

export interface CartItem {
  courseId: string;
  courseTitle: string;
  price: number;
  thumbnailUrl?: string;
  addedAt: FirestoreTimestamp;
}

export interface Cart extends BaseDocument {
  userId: string;
  items: CartItem[];
  promotionCode?: string;
  promotionId?: string;
  discountAmount?: number;
}

export type UpdateCartInput = Partial<
  Omit<Cart, "id" | "createdAt" | "updatedAt">
>;

// ============================================
// Wishlist
// ============================================

export interface WishlistItem {
  courseId: string;
  addedAt: FirestoreTimestamp;
}

export interface Wishlist extends BaseDocument {
  userId: string;
  items: WishlistItem[];
}

// ============================================
// Notification
// ============================================

export type NotificationType = "info" | "success" | "warning" | "error";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: FirestoreTimestamp;
}

// ============================================
// Analytics Types
// ============================================

export interface CourseAnalytics {
  courseId: string;
  enrollmentCount: number;
  completionCount: number;
  completionRate: number;
  averageProgress: number;
  averageQuizScore: number;
  totalRevenue: number;
  ratingAvg: number;
  ratingCount: number;
}

export interface QuizAnalytics {
  quizId: string;
  attemptCount: number;
  passRate: number;
  averageScore: number;
  averageTimeSeconds: number;
  questionStats: QuestionStats[];
}

export interface QuestionStats {
  questionId: string;
  correctCount: number;
  incorrectCount: number;
  correctRate: number;
  discrimination?: number;
}

export interface UserActivityStats {
  period: string;
  newRegistrations: number;
  activeUsers: number;
  totalLogins: number;
}

export interface SalesStats {
  period: string;
  totalSales: number;
  transactionCount: number;
  averageOrderValue: number;
}
