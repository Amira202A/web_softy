import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/query/queryClient";
import {
  getQuiz,
  getQuizByModule,
  getQuizzesByCourse,
  getQuizzesByTeacher,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
  submitQuiz,
  getUserQuizResult,
  getUserQuizResults,
  getQuizResults,
  getQuizAnalytics,
} from "@/features/quizzes";
import type { CreateQuizInput, UpdateQuizInput, Question } from "@/types";

// ============================================
// Quiz Queries
// ============================================

/**
 * Hook to fetch a single quiz
 */
export function useQuiz(quizId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quizzes.detail(quizId ?? ""),
    queryFn: () => getQuiz(quizId!),
    enabled: !!quizId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to fetch quiz by module
 */
export function useQuizByModule(moduleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quizzes.byModule(moduleId ?? ""),
    queryFn: () => getQuizByModule(moduleId!),
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to fetch quizzes by course
 */
export function useQuizzesByCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quizzes.byCourse(courseId ?? ""),
    queryFn: () => getQuizzesByCourse(courseId!),
    enabled: !!courseId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to fetch all quizzes for a teacher (across all their courses)
 */
export function useTeacherQuizzes(courseIds: string[]) {
  return useQuery({
    queryKey: ["quizzes", "teacher", courseIds],
    queryFn: () => getQuizzesByTeacher(courseIds),
    enabled: courseIds.length > 0,
    staleTime: 1000 * 60 * 2,
    refetchOnMount: "always",
  });
}

// ============================================
// Quiz Mutations
// ============================================

/**
 * Hook to create a quiz
 */
export function useCreateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateQuizInput) => createQuiz(data),
    onSuccess: (_, data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.byCourse(data.courseId),
      });
      if (data.moduleId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizzes.byModule(data.moduleId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.modules.detail(data.moduleId),
        });
      }
    },
  });
}

/**
 * Hook to update a quiz
 */
export function useUpdateQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      data,
    }: {
      quizId: string;
      data: UpdateQuizInput;
      courseId?: string;
    }) => updateQuiz(quizId, data),
    onSuccess: (_, { quizId, courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.detail(quizId),
      });
      if (courseId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.quizzes.byCourse(courseId),
        });
      }
    },
  });
}

/**
 * Hook to delete a quiz
 */
export function useDeleteQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ quizId }: { quizId: string; courseId: string }) =>
      deleteQuiz(quizId),
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.byCourse(courseId),
      });
    },
  });
}

// ============================================
// Question Mutations
// ============================================

/**
 * Hook to add a question
 */
export function useAddQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      question,
    }: {
      quizId: string;
      question: Omit<Question, "id">;
    }) => addQuestion(quizId, question),
    onSuccess: (_, { quizId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.detail(quizId),
      });
    },
  });
}

/**
 * Hook to update a question
 */
export function useUpdateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      questionId,
      updates,
    }: {
      quizId: string;
      questionId: string;
      updates: Partial<Question>;
    }) => updateQuestion(quizId, questionId, updates),
    onSuccess: (_, { quizId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.detail(quizId),
      });
    },
  });
}

/**
 * Hook to delete a question
 */
export function useDeleteQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      questionId,
    }: {
      quizId: string;
      questionId: string;
    }) => deleteQuestion(quizId, questionId),
    onSuccess: (_, { quizId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.detail(quizId),
      });
    },
  });
}

/**
 * Hook to reorder questions
 */
export function useReorderQuestions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      questionIds,
    }: {
      quizId: string;
      questionIds: string[];
    }) => reorderQuestions(quizId, questionIds),
    onSuccess: (_, { quizId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizzes.detail(quizId),
      });
    },
  });
}

// ============================================
// Quiz Result Queries & Mutations
// ============================================

/**
 * Hook to fetch user's result for a quiz
 */
export function useUserQuizResult(
  userId: string | undefined,
  quizId: string | undefined
) {
  return useQuery({
    queryKey: queryKeys.quizResults.userQuiz(userId ?? "", quizId ?? ""),
    queryFn: () => getUserQuizResult(userId!, quizId!),
    enabled: !!userId && !!quizId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to fetch all results for a user
 */
export function useUserQuizResults(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quizResults.byUser(userId ?? ""),
    queryFn: () => getUserQuizResults(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to fetch all results for a quiz (teacher/admin view)
 */
export function useQuizResults(quizId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.quizResults.byQuiz(quizId ?? ""),
    queryFn: () => getQuizResults(quizId!),
    enabled: !!quizId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to submit a quiz
 */
export function useSubmitQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      quizId,
      userId,
      answers,
      timeSpentSeconds,
    }: {
      quizId: string;
      userId: string;
      answers: Array<{ questionId: string; answer: string | string[] }>;
      timeSpentSeconds?: number;
    }) => submitQuiz(quizId, userId, answers, timeSpentSeconds),
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizResults.byUser(result.userId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.quizResults.userQuiz(result.userId, result.quizId),
      });
    },
  });
}

// ============================================
// Quiz Analytics
// ============================================

/**
 * Hook to fetch quiz analytics
 */
export function useQuizAnalytics(quizId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.analytics.quizStats(quizId ?? ""),
    queryFn: () => getQuizAnalytics(quizId!),
    enabled: !!quizId,
    staleTime: 1000 * 60 * 5,
  });
}
