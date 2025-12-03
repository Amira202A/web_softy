import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/query/queryClient";
import {
  getModule,
  getModulesByCourse,
  createModule,
  updateModule,
  deleteModule,
  reorderModules,
  getModuleWithContents,
} from "@/features/courses";
import type { CreateModuleInput, UpdateModuleInput } from "@/types";

// ============================================
// Module Queries
// ============================================

/**
 * Hook to fetch a single module
 */
export function useModule(moduleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.modules.detail(moduleId ?? ""),
    queryFn: () => getModule(moduleId!),
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to fetch modules by course
 */
export function useModulesByCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.modules.byCourse(courseId ?? ""),
    queryFn: () => getModulesByCourse(courseId!),
    enabled: !!courseId,
    staleTime: 1000 * 60 * 2,
    refetchOnMount: "always",
  });
}

/**
 * Hook to fetch module with contents
 */
export function useModuleWithContents(moduleId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.modules.detail(moduleId ?? ""), "contents"],
    queryFn: () => getModuleWithContents(moduleId!),
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 5,
  });
}

// ============================================
// Module Mutations
// ============================================

/**
 * Hook to create a module
 */
export function useCreateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateModuleInput) => createModule(data),
    onSuccess: (_, data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.byCourse(data.courseId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.courses.detail(data.courseId),
      });
    },
  });
}

/**
 * Hook to update a module
 */
export function useUpdateModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      moduleId,
      data,
    }: {
      moduleId: string;
      data: UpdateModuleInput;
      courseId: string;
    }) => updateModule(moduleId, data),
    onSuccess: (_, { moduleId, courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.detail(moduleId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.byCourse(courseId),
      });
    },
  });
}

/**
 * Hook to delete a module
 */
export function useDeleteModule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ moduleId }: { moduleId: string; courseId: string }) =>
      deleteModule(moduleId),
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.byCourse(courseId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.courses.detail(courseId),
      });
    },
  });
}

/**
 * Hook to reorder modules
 */
export function useReorderModules() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      courseId,
      moduleIds,
    }: {
      courseId: string;
      moduleIds: string[];
    }) => reorderModules(courseId, moduleIds),
    onSuccess: (_, { courseId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.byCourse(courseId),
      });
    },
  });
}
