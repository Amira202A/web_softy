import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSubscriptionPlan,
  listSubscriptionPlans,
  getActiveSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  toggleSubscriptionPlanStatus,
  getUserSubscription,
  getUserSubscriptionHistory,
  createUserSubscription,
  cancelUserSubscription,
  hasActiveSubscription,
} from "@/features/commercial/subscriptionService";
import type {
  CreateSubscriptionPlanInput,
  UpdateSubscriptionPlanInput,
  CreateUserSubscriptionInput,
} from "@/types";

// Query keys factory
export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  plans: () => [...subscriptionKeys.all, "plans"] as const,
  plansList: () => [...subscriptionKeys.plans(), "list"] as const,
  activePlans: () => [...subscriptionKeys.plans(), "active"] as const,
  planDetail: (id: string) =>
    [...subscriptionKeys.plans(), "detail", id] as const,
  userSubscriptions: () => [...subscriptionKeys.all, "user"] as const,
  userSubscription: (userId: string) =>
    [...subscriptionKeys.userSubscriptions(), userId] as const,
  userHistory: (userId: string) =>
    [...subscriptionKeys.userSubscriptions(), userId, "history"] as const,
  access: (userId: string) =>
    [...subscriptionKeys.userSubscriptions(), userId, "access"] as const,
};

// ============================================
// Subscription Plans Hooks
// ============================================

/**
 * Hook to get a single subscription plan by ID
 */
export function useSubscriptionPlan(planId: string | undefined) {
  return useQuery({
    queryKey: subscriptionKeys.planDetail(planId ?? ""),
    queryFn: () => getSubscriptionPlan(planId!),
    enabled: !!planId,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Hook to get all subscription plans
 */
export function useSubscriptionPlans() {
  return useQuery({
    queryKey: subscriptionKeys.plansList(),
    queryFn: () => listSubscriptionPlans(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get active subscription plans only
 */
export function useActiveSubscriptionPlans() {
  return useQuery({
    queryKey: subscriptionKeys.activePlans(),
    queryFn: () => getActiveSubscriptionPlans(),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to create a new subscription plan
 */
export function useCreateSubscriptionPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateSubscriptionPlanInput) =>
      createSubscriptionPlan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.plans(),
      });
    },
  });
}

/**
 * Hook to update a subscription plan
 */
export function useUpdateSubscriptionPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      planId,
      data,
    }: {
      planId: string;
      data: UpdateSubscriptionPlanInput;
    }) => updateSubscriptionPlan(planId, data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.planDetail(variables.planId),
      });
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.plansList(),
      });
    },
  });
}

/**
 * Hook to delete a subscription plan
 */
export function useDeleteSubscriptionPlan() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: string) => deleteSubscriptionPlan(planId),
    onSuccess: (_result, planId) => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.planDetail(planId),
      });
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.plans(),
      });
    },
  });
}

/**
 * Hook to toggle subscription plan active status
 */
export function useTogglePlanStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ planId, active }: { planId: string; active: boolean }) =>
      toggleSubscriptionPlanStatus(planId, active),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.planDetail(variables.planId),
      });
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.plans(),
      });
    },
  });
}

// ============================================
// User Subscriptions Hooks
// ============================================

/**
 * Hook to get the current subscription for a user
 */
export function useUserSubscription(userId: string | undefined) {
  return useQuery({
    queryKey: subscriptionKeys.userSubscription(userId ?? ""),
    queryFn: () => getUserSubscription(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get subscription history for a user
 */
export function useUserSubscriptionHistory(userId: string | undefined) {
  return useQuery({
    queryKey: subscriptionKeys.userHistory(userId ?? ""),
    queryFn: () => getUserSubscriptionHistory(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to check if user has active subscription
 */
export function useSubscriptionAccess(userId: string | undefined) {
  return useQuery({
    queryKey: subscriptionKeys.access(userId ?? ""),
    queryFn: () => hasActiveSubscription(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes - check more frequently
  });
}

/**
 * Hook to create a user subscription
 */
export function useCreateUserSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserSubscriptionInput) =>
      createUserSubscription(data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.userSubscription(variables.userId),
      });
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.access(variables.userId),
      });
    },
  });
}

/**
 * Hook to cancel a user subscription
 */
export function useCancelUserSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (subscriptionId: string) =>
      cancelUserSubscription(subscriptionId),
    onSuccess: () => {
      // We need to invalidate all user subscriptions since we don't know the userId
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.userSubscriptions(),
      });
    },
  });
}
