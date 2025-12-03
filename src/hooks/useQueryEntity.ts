import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import {
  getDocument,
  getDocuments,
  createDocument,
  updateDocument,
  deleteDocument,
  type QueryOptions,
} from "@/lib/dbService";
import type { BaseDocument } from "@/types";

// ============================================
// Generic Entity Query Hook
// ============================================

interface UseEntityOptions<T> extends Omit<
  UseQueryOptions<T | null>,
  "queryKey" | "queryFn"
> {
  enabled?: boolean;
}

export function useEntity<T extends BaseDocument>(
  collectionName: string,
  documentId: string | undefined,
  queryKey: readonly unknown[],
  options: UseEntityOptions<T> = {}
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      if (!documentId) return null;
      return getDocument<T>(collectionName, documentId);
    },
    enabled: !!documentId && (options.enabled ?? true),
    ...options,
  });
}

// ============================================
// Generic Entity List Query Hook
// ============================================

interface UseEntitiesOptions<T> extends Omit<
  UseQueryOptions<T[]>,
  "queryKey" | "queryFn"
> {
  queryOptions?: QueryOptions;
  enabled?: boolean;
}

export function useEntities<T extends BaseDocument>(
  collectionName: string,
  queryKey: readonly unknown[],
  options: UseEntitiesOptions<T> = {}
) {
  const { queryOptions, ...restOptions } = options;

  return useQuery({
    queryKey,
    queryFn: async () => {
      return getDocuments<T>(collectionName, queryOptions);
    },
    ...restOptions,
  });
}

// ============================================
// Generic Create Mutation Hook
// ============================================

interface UseCreateEntityOptions<T> {
  onSuccess?: (id: string, data: T) => void;
  onError?: (error: Error) => void;
  invalidateKeys?: readonly unknown[][];
}

export function useCreateEntity<T extends Record<string, unknown>>(
  collectionName: string,
  options: UseCreateEntityOptions<T> = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: T) => {
      return createDocument(collectionName, data);
    },
    onSuccess: (id, data) => {
      // Invalidate related queries
      if (options.invalidateKeys) {
        for (const key of options.invalidateKeys) {
          queryClient.invalidateQueries({ queryKey: key });
        }
      }
      options.onSuccess?.(id, data);
    },
    onError: (error: Error) => {
      options.onError?.(error);
    },
  });
}

// ============================================
// Generic Update Mutation Hook
// ============================================

interface UseUpdateEntityOptions<T> {
  onSuccess?: (id: string, data: Partial<T>) => void;
  onError?: (error: Error) => void;
  invalidateKeys?: readonly unknown[][];
}

export function useUpdateEntity<T extends Record<string, unknown>>(
  collectionName: string,
  options: UseUpdateEntityOptions<T> = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<T> }) => {
      await updateDocument(collectionName, id, data);
      return id;
    },
    onSuccess: (id, { data }) => {
      if (options.invalidateKeys) {
        for (const key of options.invalidateKeys) {
          queryClient.invalidateQueries({ queryKey: key });
        }
      }
      options.onSuccess?.(id, data);
    },
    onError: (error: Error) => {
      options.onError?.(error);
    },
  });
}

// ============================================
// Generic Delete Mutation Hook
// ============================================

interface UseDeleteEntityOptions {
  onSuccess?: (id: string) => void;
  onError?: (error: Error) => void;
  invalidateKeys?: readonly unknown[][];
}

export function useDeleteEntity(
  collectionName: string,
  options: UseDeleteEntityOptions = {}
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await deleteDocument(collectionName, id);
      return id;
    },
    onSuccess: (id) => {
      if (options.invalidateKeys) {
        for (const key of options.invalidateKeys) {
          queryClient.invalidateQueries({ queryKey: key });
        }
      }
      options.onSuccess?.(id);
    },
    onError: (error: Error) => {
      options.onError?.(error);
    },
  });
}

// ============================================
// Optimistic Update Helper
// ============================================

export function useOptimisticUpdate<T extends BaseDocument>(
  queryKey: readonly unknown[]
) {
  const queryClient = useQueryClient();

  const updateOptimistically = (
    _id: string,
    updater: (old: T | null) => T | null
  ) => {
    queryClient.setQueryData<T | null>(queryKey, (old) => updater(old ?? null));
  };

  const updateListOptimistically = (id: string, updater: (item: T) => T) => {
    queryClient.setQueryData<T[]>(
      queryKey,
      (old) => old?.map((item) => (item.id === id ? updater(item) : item)) ?? []
    );
  };

  const addToListOptimistically = (item: T) => {
    queryClient.setQueryData<T[]>(queryKey, (old) => [...(old ?? []), item]);
  };

  const removeFromListOptimistically = (id: string) => {
    queryClient.setQueryData<T[]>(
      queryKey,
      (old) => old?.filter((item) => item.id !== id) ?? []
    );
  };

  return {
    updateOptimistically,
    updateListOptimistically,
    addToListOptimistically,
    removeFromListOptimistically,
  };
}
