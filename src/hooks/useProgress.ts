import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "./useAuth";
import { queryKeys } from "@/query/queryClient";
import { COLLECTIONS } from "@/config/constants";
import type { StudentCourseProgress, Module } from "@/types";

// ============================================
// Progress Hook
// ============================================

interface UseProgressOptions {
  courseId: string;
  modules?: Module[];
}

export function useProgress({ courseId, modules = [] }: UseProgressOptions) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id;

  // Fetch progress
  const { data: progress, isLoading } = useQuery({
    queryKey: queryKeys.progress.byCourse(userId ?? "", courseId),
    queryFn: async () => {
      if (!userId) return null;

      const progressRef = doc(
        db,
        COLLECTIONS.PROGRESS,
        `${userId}_${courseId}`
      );
      const progressSnap = await getDoc(progressRef);

      if (!progressSnap.exists()) {
        return null;
      }

      return {
        id: progressSnap.id,
        ...progressSnap.data(),
      } as StudentCourseProgress;
    },
    enabled: !!userId && !!courseId,
  });

  // Initialize progress
  const initProgressMutation = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Not authenticated");

      const progressId = `${userId}_${courseId}`;
      const progressRef = doc(db, COLLECTIONS.PROGRESS, progressId);

      const initialProgress: Omit<
        StudentCourseProgress,
        "id" | "createdAt" | "updatedAt"
      > = {
        userId,
        courseId,
        completedModuleIds: [],
        completedContentIds: [],
        percentComplete: 0,
        certificateIssued: false,
        lastAccessedAt: new Date(),
      };

      await setDoc(progressRef, {
        ...initialProgress,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastAccessedAt: serverTimestamp(),
      });

      return { id: progressId, ...initialProgress } as StudentCourseProgress;
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.progress.byCourse(userId, courseId),
        });
      }
    },

    onError: (error) => {
      console.error("Error initializing progress:", error);
    },
  });

  // Complete module
  const completeModuleMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      if (!userId) throw new Error("Not authenticated");

      const progressId = `${userId}_${courseId}`;
      const progressRef = doc(db, COLLECTIONS.PROGRESS, progressId);
      const progressSnap = await getDoc(progressRef);

      if (!progressSnap.exists()) {
        await initProgressMutation.mutateAsync();
      }

      const currentData = progressSnap.data() as StudentCourseProgress;
      const completedModuleIds = currentData?.completedModuleIds ?? [];

      if (!completedModuleIds.includes(moduleId)) {
        const newCompletedIds = [...completedModuleIds, moduleId];
        const totalModules = modules.length || 1;
        const percentComplete = Math.round(
          (newCompletedIds.length / totalModules) * 100
        );

        await updateDoc(progressRef, {
          completedModuleIds: newCompletedIds,
          percentComplete,
          currentModuleId: moduleId,
          lastAccessedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.progress.byCourse(userId, courseId),
        });
      }
    },
  });

  // Complete content
  const completeContentMutation = useMutation({
    mutationFn: async ({
      contentId,
      moduleId,
    }: {
      contentId: string;
      moduleId: string;
    }) => {
      if (!userId) throw new Error("Not authenticated");

      const progressId = `${userId}_${courseId}`;
      const progressRef = doc(db, COLLECTIONS.PROGRESS, progressId);
      const progressSnap = await getDoc(progressRef);

      if (!progressSnap.exists()) {
        await initProgressMutation.mutateAsync();
      }

      const currentData = progressSnap.data() as StudentCourseProgress;
      const completedContentIds = currentData?.completedContentIds ?? [];

      if (!completedContentIds.includes(contentId)) {
        await updateDoc(progressRef, {
          completedContentIds: [...completedContentIds, contentId],
          currentContentId: contentId,
          currentModuleId: moduleId,
          lastAccessedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.progress.byCourse(userId, courseId),
        });
      }
    },
  });

  // Update last accessed
  const updateLastAccessedMutation = useMutation({
    mutationFn: async () => {
      if (!userId) return;

      const progressId = `${userId}_${courseId}`;
      const progressRef = doc(db, COLLECTIONS.PROGRESS, progressId);

      await updateDoc(progressRef, {
        lastAccessedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
  });

  // Issue certificate
  const issueCertificateMutation = useMutation({
    mutationFn: async (certificateId: string) => {
      if (!userId) throw new Error("Not authenticated");

      const progressId = `${userId}_${courseId}`;
      const progressRef = doc(db, COLLECTIONS.PROGRESS, progressId);

      await updateDoc(progressRef, {
        certificateIssued: true,
        certificateId,
        updatedAt: serverTimestamp(),
      });
    },
    onSuccess: () => {
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.progress.byCourse(userId, courseId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.certificates.byCourse(userId, courseId),
        });
      }
    },
  });

  // Computed values
  const isComplete = progress?.percentComplete === 100;
  const completedModuleIds = progress?.completedModuleIds ?? [];
  const completedContentIds = progress?.completedContentIds ?? [];
  const percentComplete = progress?.percentComplete ?? 0;

  const isModuleCompleted = (moduleId: string) =>
    completedModuleIds.includes(moduleId);
  const isContentCompleted = (contentId: string) =>
    completedContentIds.includes(contentId);

  return {
    progress,
    isLoading,
    percentComplete,
    completedModuleIds,
    completedContentIds,
    isComplete,
    certificateIssued: progress?.certificateIssued ?? false,
    currentModuleId: progress?.currentModuleId,
    currentContentId: progress?.currentContentId,
    isModuleCompleted,
    isContentCompleted,
    initProgress: initProgressMutation.mutate,
    completeModule: completeModuleMutation.mutate,
    completeContent: completeContentMutation.mutate,
    updateLastAccessed: updateLastAccessedMutation.mutate,
    issueCertificate: issueCertificateMutation.mutate,
  };
}

// ============================================
// All Progress Hook (for dashboard)
// ============================================

export function useAllProgress() {
  const { user } = useAuth();
  const userId = user?.id;

  return useQuery({
    queryKey: queryKeys.progress.byUser(userId ?? ""),
    queryFn: async () => {
      if (!userId) return [];

      // This would need a proper query implementation
      // For now, return empty array
      return [] as StudentCourseProgress[];
    },
    enabled: !!userId,
  });
}
