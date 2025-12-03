export {
  AuthProvider,
  useAuth,
  useCurrentUser,
  useIsAuthenticated,
  useUserRole,
} from "./useAuth";
export { useCart } from "./useCart";
export { useProgress, useAllProgress } from "./useProgress";
export { useQuizEngine, formatQuizTime } from "./useQuizEngine";
export {
  useEntity,
  useEntities,
  useCreateEntity,
  useUpdateEntity,
  useDeleteEntity,
  useOptimisticUpdate,
} from "./useQueryEntity";

// Course hooks
export {
  useCourse,
  useCourses,
  usePublishedCourses,
  useTeacherCourses,
  useCourseSearch,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  usePublishCourse,
  useUnpublishCourse,
  usePrefetchCourse,
  useEnrolledCourses,
  useTeacherStudents,
  useCourseAnalytics,
  type EnrolledCourse,
  type TeacherStudent,
  type CourseAnalyticsData,
} from "./useCourse";

// Module hooks
export {
  useModule,
  useModulesByCourse,
  useModuleWithContents,
  useCreateModule,
  useUpdateModule,
  useDeleteModule,
  useReorderModules,
} from "./useModule";

// Content hooks
export {
  useContent,
  useContentsByModule,
  useCreateContent,
  useUpdateContent,
  useDeleteContent,
  useReorderContents,
} from "./useContent";

// Quiz hooks
export {
  useQuiz,
  useQuizByModule,
  useQuizzesByCourse,
  useCreateQuiz,
  useUpdateQuiz,
  useDeleteQuiz,
  useAddQuestion,
  useUpdateQuestion,
  useDeleteQuestion,
  useReorderQuestions,
  useUserQuizResult,
  useUserQuizResults,
  useQuizResults,
  useSubmitQuiz,
  useQuizAnalytics,
} from "./useQuiz";

// Payment hooks
export {
  usePayment,
  usePayments,
  useUserPayments,
  usePaymentStats,
  useCreatePayment,
  useUpdatePaymentStatus,
  useRetryPayment,
  paymentKeys,
} from "./usePayment";

// Promotion hooks
export {
  usePromotion,
  usePromotionByCode,
  usePromotions,
  useActivePromotions,
  useCreatePromotion,
  useUpdatePromotion,
  useDeletePromotion,
  useTogglePromotionStatus,
  useValidatePromotionCode,
  useIncrementPromotionUsage,
  promotionKeys,
} from "./usePromotion";

// Subscription hooks
export {
  useSubscriptionPlan,
  useSubscriptionPlans,
  useActiveSubscriptionPlans,
  useCreateSubscriptionPlan,
  useUpdateSubscriptionPlan,
  useDeleteSubscriptionPlan,
  useTogglePlanStatus,
  useUserSubscription,
  useUserSubscriptionHistory,
  useSubscriptionAccess,
  useCreateUserSubscription,
  useCancelUserSubscription,
  subscriptionKeys,
} from "./useSubscription";

// User hooks
export {
  useUser,
  useUsers,
  useUsersByRole,
  useUpdateUser,
  useUpdateUserRole,
  useBlockUser,
  useUnblockUser,
  useDeleteUser,
  userKeys,
} from "./useUser";

// Audit hooks
export {
  useAuditLogs,
  useActorAuditLogs,
  useLogAuditAction,
  auditKeys,
} from "./useAudit";
