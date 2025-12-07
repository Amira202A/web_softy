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
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to get a payment by provider reference
 */
export function usePaymentByProviderRef(providerRef: string | undefined) {
  return useQuery({
    queryKey: [...paymentKeys.all, "providerRef", providerRef] as const,
    queryFn: () => getPaymentByProviderRef(providerRef!),
    enabled: !!providerRef,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to get all payments list
 */
export function usePayments(options?: PaymentListOptions) {
  return useQuery({
    queryKey: paymentKeys.list(options),
    queryFn: () => listPayments(options),
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Hook to get user payments
 */
export function useUserPayments(userId: string | undefined) {
  return useQuery({
    queryKey: paymentKeys.byUser(userId ?? ""),
    queryFn: () => getUserPayments(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Hook to get payment stats
 */
export function usePaymentStats(options?: {
  startDate?: Date;
  endDate?: Date;
}) {
  return useQuery({
    queryKey: paymentKeys.stats(options),
    queryFn: () => getPaymentStats(options),
    staleTime: 1000 * 60 * 10,
  });
}

/**
 * Hook to create a payment
 */
export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePaymentInput) => createPayment(data),
    onSuccess: (_paymentId, variables) => {
      queryClient.invalidateQueries({
        queryKey: paymentKeys.byUser(variables.userId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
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
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(variables.paymentId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.stats(),
      });
    },
  });
}

/**
 * Hook to retry payment
 */
export function useRetryPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => retryPayment(paymentId),
    onSuccess: (_result, paymentId) => {
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(paymentId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
    },
  });
}

/**
 * Hook to complete payment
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
      queryClient.invalidateQueries({
        queryKey: paymentKeys.detail(variables.paymentId),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: paymentKeys.stats(),
      });
    },
  });
}

/* ---------------------------------------------------------
   🔥 NEW : Hook Paymee checkout (frontend)
----------------------------------------------------------*/
export function usePaymeeCheckout() {
  const { mutateAsync: create } = useCreatePayment();

  const startPaymeePayment = async ({
    amount,
    userId,
    courseId,
  }: {
    amount: number;
    userId: string;
    courseId: string;
  }) => {
    // 1️⃣ Enregistrer le paiement dans Firestore
    const paymentId = await create({
      amount,
      userId,
      courseId,
      provider: "paymee",
      status: "pending",
    });

    // 2️⃣ Appeler l’API Paymee
    const res = await fetch("https://api.paymee.tn/v2/payments/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${import.meta.env.VITE_PAYMEE_API_KEY}`,
      },
      body: JSON.stringify({
        amount,
        note: `Payment for course ${courseId}`,
        back_url: `https://tonsite.com/payment/callback?pid=${paymentId}`,
      }),
    });

    const data = await res.json();

    // 3️⃣ Redirection Paymee
    window.location.href = data.data.redirect_url;
  };

  return { startPaymeePayment };
}
