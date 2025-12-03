import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPromotion,
  getPromotionByCode,
  listPromotions,
  getActivePromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  togglePromotionStatus,
  validatePromotionCodeForCart,
  incrementPromotionUsage,
} from "@/features/commercial/promotionService";
import type {
  CreatePromotionInput,
  UpdatePromotionInput,
  CartItem,
} from "@/types";

// Query keys factory
export const promotionKeys = {
  all: ["promotions"] as const,
  lists: () => [...promotionKeys.all, "list"] as const,
  list: () => [...promotionKeys.lists(), "all"] as const,
  active: () => [...promotionKeys.lists(), "active"] as const,
  details: () => [...promotionKeys.all, "detail"] as const,
  detail: (id: string) => [...promotionKeys.details(), id] as const,
  byCode: (code: string) => [...promotionKeys.all, "code", code] as const,
};

/**
 * Hook to get a single promotion by ID
 */
export function usePromotion(promotionId: string | undefined) {
  return useQuery({
    queryKey: promotionKeys.detail(promotionId ?? ""),
    queryFn: () => getPromotion(promotionId!),
    enabled: !!promotionId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get a promotion by code
 */
export function usePromotionByCode(code: string | undefined) {
  return useQuery({
    queryKey: promotionKeys.byCode(code ?? ""),
    queryFn: () => getPromotionByCode(code!),
    enabled: !!code,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get all promotions
 */
export function usePromotions() {
  return useQuery({
    queryKey: promotionKeys.list(),
    queryFn: () => listPromotions(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to get active promotions only
 */
export function useActivePromotions() {
  return useQuery({
    queryKey: promotionKeys.active(),
    queryFn: () => getActivePromotions(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to create a new promotion
 */
export function useCreatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      data,
      customId,
    }: {
      data: CreatePromotionInput;
      customId?: string;
    }) => createPromotion(data, customId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
    },
  });
}

/**
 * Hook to update a promotion
 */
export function useUpdatePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      promotionId,
      data,
    }: {
      promotionId: string;
      data: UpdatePromotionInput;
    }) => updatePromotion(promotionId, data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.detail(variables.promotionId),
      });
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
    },
  });
}

/**
 * Hook to delete a promotion
 */
export function useDeletePromotion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promotionId: string) => deletePromotion(promotionId),
    onSuccess: (_result, promotionId) => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.detail(promotionId),
      });
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
    },
  });
}

/**
 * Hook to toggle promotion active status
 */
export function useTogglePromotionStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      promotionId,
      active,
    }: {
      promotionId: string;
      active: boolean;
    }) => togglePromotionStatus(promotionId, active),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.detail(variables.promotionId),
      });
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
    },
  });
}

/**
 * Hook to validate a promotion code for cart items
 */
export function useValidatePromotionCode() {
  return useMutation({
    mutationFn: ({
      code,
      cartItems,
    }: {
      code: string;
      cartItems: CartItem[];
    }) => validatePromotionCodeForCart(code, cartItems),
  });
}

/**
 * Hook to increment promotion usage count
 */
export function useIncrementPromotionUsage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (promotionId: string) => incrementPromotionUsage(promotionId),
    onSuccess: (_result, promotionId) => {
      queryClient.invalidateQueries({
        queryKey: promotionKeys.detail(promotionId),
      });
      queryClient.invalidateQueries({
        queryKey: promotionKeys.lists(),
      });
    },
  });
}
