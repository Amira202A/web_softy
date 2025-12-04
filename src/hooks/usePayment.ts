import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getPayment,
  getPaymentByProviderRef,
  getUserPayments,
  listPayments,
  createPayment,
  updatePaymentStatus,
  completePaymentAndUnlockCourses,
  retryPayment,
  getPaymentStats,
  type PaymentListOptions,
} from "@/features/payments/paymentService";
import type { CreatePaymentInput, PaymentStatus } from "@/types";

// Query keys factory
export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (options?: PaymentListOptions) =>
    [...paymentKeys.lists(), options] as const,
  details: () => [...paymentKeys.all, "detail"] as const,
  detail: (id: string) => [...paymentKeys.details(), id] as const,
  byUser: (userId: string) => [...paymentKeys.all, "user", userId] as const,
  stats: (options?: { startDate?: Date; endDate?: Date }) =>
    [
      ...paymentKeys.all,
      "stats",
      options?.startDate?.toISOString(),
      options?.endDate?.toISOString(),
    ] as const,
};

/**
 * Hook to get a single payment by ID
 */
export function usePayment(paymentId: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.detail(paymentId ?? ""),
    queryFn: () => getPayment(paymentId!),
    enabled: !!paymentId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get a payment by provider reference (Paymee token)
 */
export function usePaymentByProviderRef(providerRef: string | undefined) {
  return useQuery({
    queryKey: [...paymentKeys.all, "providerRef", providerRef] as const,
    queryFn: () => getPaymentByProviderRef(providerRef!),
    enabled: !!providerRef,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get all payments with optional filters
 */
export function usePayments(options?: PaymentListOptions) {
  return useQuery({
    queryKey: paymentKeys.list(options),
    queryFn: () => listPayments(options),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to get payments for a specific user
 */
export function useUserPayments(userId: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.byUser(userId ?? ""),
    queryFn: () => getUserPayments(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Hook to get payment statistics
 */
export function usePaymentStats(options?: {
  startDate?: Date;
  endDate?: Date;
}) {
  return useQuery({
    queryKey: paymentKeys.stats(options),
    queryFn: () => getPaymentStats(options),
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Hook to create a new payment
 */
export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePaymentInput) => createPayment(data),
    onSuccess: (_paymentId, variables) => {
      // Invalidate user payments
      queryClient.invalidateQueries({
        queryKey: paymentKeys.byUser(variables.userId),
      });
      // Invalidate all payments list
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
      // Invalidate stats
      queryClient.invalidateQueries({
        queryKey: paymentKeys.stats(),
      });
    },
  });
}

/**
 * Hook to update payment status
 */
export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      status,
      providerReference,
      rawResponse,
    }: {
      paymentId: string;
      status: PaymentStatus;
      providerReference?: string;
      rawResponse?: Record<string, unknown>;
    }) =>
      updatePaymentStatus(paymentId, status, providerReference, rawResponse),
    onSuccess: (_result, variables) => {
      // Invalidate the specific payment
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(variables.paymentId),
      });
      // Invalidate all payments list
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
      // Invalidate stats
      queryClient.invalidateQueries({
        queryKey: paymentKeys.stats(),
      });
    },
  });
}

/**
 * Hook to retry a failed payment
 */
export function useRetryPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => retryPayment(paymentId),
    onSuccess: (_result, paymentId) => {
      // Invalidate the specific payment
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(paymentId),
      });
      // Invalidate all payments list
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
    },
  });
}

/**
 * Hook to complete payment and unlock courses
 */
export function useCompletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      providerRef,
      rawResponse,
    }: {
      paymentId: string;
      providerRef: string;
      rawResponse?: Record<string, unknown>;
    }) => completePaymentAndUnlockCourses(paymentId, providerRef, rawResponse),
    onSuccess: (_result, variables) => {
      // Invalidate the specific payment
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(variables.paymentId),
      });
      // Invalidate all payments list
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
      // Invalidate stats
      queryClient.invalidateQueries({
        queryKey: paymentKeys.stats(),
      });
    },
  });
}
