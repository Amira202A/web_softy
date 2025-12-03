import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/query/queryClient";
import {
  getContent,
  getContentsByModule,
  createContent,
  updateContent,
  deleteContent,
  reorderContents,
} from "@/features/courses";
import type { CreateContentInput, UpdateContentInput } from "@/types";

// ============================================
// Content Queries
// ============================================

/**
 * Hook to fetch a single content
 */
export function useContent(contentId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.contents.detail(contentId ?? ""),
    queryFn: () => getContent(contentId!),
    enabled: !!contentId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to fetch contents by module
 */
export function useContentsByModule(moduleId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.contents.byModule(moduleId ?? ""),
    queryFn: () => getContentsByModule(moduleId!),
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 2,
  });
}

// ============================================
// Content Mutations
// ============================================

/**
 * Hook to create content
 */
export function useCreateContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateContentInput) => createContent(data),
    onSuccess: (_, data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.contents.byModule(data.moduleId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.modules.detail(data.moduleId),
      });
    },
  });
}

/**
 * Hook to update content
 */
export function useUpdateContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      contentId,
      data,
    }: {
      contentId: string;
      data: UpdateContentInput;
      moduleId: string;
    }) => updateContent(contentId, data),
    onSuccess: (_, { contentId, moduleId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.contents.detail(contentId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.contents.byModule(moduleId),
      });
    },
  });
}

/**
 * Hook to delete content
 */
export function useDeleteContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      contentId,
      deleteFile = true,
    }: {
      contentId: string;
      moduleId: string;
      deleteFile?: boolean;
    }) => deleteContent(contentId, deleteFile),
    onSuccess: (_, { moduleId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.contents.byModule(moduleId),
      });
    },
  });
}

/**
 * Hook to reorder contents
 */
export function useReorderContents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      moduleId,
      contentIds,
    }: {
      moduleId: string;
      contentIds: string[];
    }) => reorderContents(moduleId, contentIds),
    onSuccess: (_, { moduleId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.contents.byModule(moduleId),
      });
    },
  });
}
