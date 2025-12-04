import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  runTransaction,
  type DocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  Payment,
  CreatePaymentInput,
  UpdatePaymentInput,
  PaymentStatus,
} from "@/types";
import { initializeProgress } from "@/features/progress";
import { incrementEnrollment } from "@/features/courses";

// ============================================
// Payment Service
// ============================================

export interface PaymentFilters {
  userId?: string;
  status?: PaymentStatus;
  startDate?: Date;
  endDate?: Date;
}

export interface PaymentListOptions {
  filters?: PaymentFilters;
  pageSize?: number;
  lastDoc?: DocumentSnapshot;
}

export interface PaymentListResult {
  payments: Payment[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

/**
 * Get a payment by ID
 */
export async function getPayment(paymentId: string): Promise<Payment | null> {
  const docRef = doc(db, COLLECTIONS.PAYMENTS, paymentId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Payment;
}

/**
 * Get a payment by provider reference (Paymee token)
 */
export async function getPaymentByProviderRef(
  providerRef: string
): Promise<Payment | null> {
  const q = query(
    collection(db, COLLECTIONS.PAYMENTS),
    where("providerRef", "==", providerRef),
    limit(1)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const docSnap = snapshot.docs[0];
  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Payment;
}

/**
 * List payments with filtering and pagination
 */
export async function listPayments(
  options: PaymentListOptions = {}
): Promise<PaymentListResult> {
  const { filters = {}, pageSize = 20, lastDoc } = options;

  const constraints = [];

  if (filters.userId) {
    constraints.push(where("userId", "==", filters.userId));
  }

  if (filters.status) {
    constraints.push(where("status", "==", filters.status));
  }

  constraints.push(orderBy("createdAt", "desc"));
  constraints.push(limit(pageSize + 1));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }

  const q = query(collection(db, COLLECTIONS.PAYMENTS), ...constraints);
  const snapshot = await getDocs(q);

  const docs = snapshot.docs;
  const hasMore = docs.length > pageSize;
  const payments = docs.slice(0, pageSize).map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Payment[];

  return {
    payments,
    lastDoc:
      docs.length > 0 ? docs[Math.min(docs.length - 1, pageSize - 1)] : null,
    hasMore,
  };
}

/**
 * Get payments for a user
 */
export async function getUserPayments(userId: string): Promise<Payment[]> {
  const q = query(
    collection(db, COLLECTIONS.PAYMENTS),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Payment[];
}

/**
 * Create a pending payment
 */
export async function createPayment(
  data: CreatePaymentInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.PAYMENTS, customId)
    : doc(collection(db, COLLECTIONS.PAYMENTS));

  await setDoc(docRef, {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update payment status
 */
export async function updatePaymentStatus(
  paymentId: string,
  status: PaymentStatus,
  providerRef?: string,
  rawResponse?: Record<string, unknown>
): Promise<void> {
  const updateData: UpdatePaymentInput = {
    status,
    ...(providerRef && { providerRef }),
    ...(rawResponse && { rawResponse }),
  };

  if (status === "success") {
    (updateData as Record<string, unknown>).completedAt = serverTimestamp();
  }

  await updateDoc(doc(db, COLLECTIONS.PAYMENTS, paymentId), {
    ...updateData,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Complete payment and unlock courses
 * Uses a transaction to ensure atomicity
 */
export async function completePaymentAndUnlockCourses(
  paymentId: string,
  providerRef: string,
  rawResponse?: Record<string, unknown>
): Promise<void> {
  const payment = await getPayment(paymentId);

  if (!payment) {
    throw new Error("Payment not found");
  }

  if (payment.status === "success") {
    // Already completed
    return;
  }

  await runTransaction(db, async (transaction) => {
    // Update payment status
    const paymentRef = doc(db, COLLECTIONS.PAYMENTS, paymentId);
    transaction.update(paymentRef, {
      status: "success",
      providerRef,
      rawResponse: rawResponse ?? {},
      completedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // The actual progress initialization and enrollment increment
    // will be done outside the transaction since they don't need to be atomic
  });

  // Initialize progress for each course
  for (const courseId of payment.courseIds) {
    await initializeProgress(payment.userId, courseId);
    await incrementEnrollment(courseId);
  }

  // Clear user's cart if exists
  try {
    const cartRef = doc(db, COLLECTIONS.CARTS, payment.userId);
    await updateDoc(cartRef, {
      items: [],
      promotionCode: null,
      promotionId: null,
      discountAmount: null,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Cart might not exist, ignore error
  }
}

/**
 * Mark payment as failed
 */
export async function failPayment(
  paymentId: string,
  reason: string
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PAYMENTS, paymentId), {
    status: "failed",
    failureReason: reason,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Retry a failed payment (admin action)
 */
export async function retryPayment(paymentId: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PAYMENTS, paymentId), {
    status: "pending",
    failureReason: null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Manually grant course access (admin action)
 */
export async function grantCourseAccess(
  userId: string,
  courseIds: string[],
  reason: string
): Promise<string> {
  // Create a payment record for audit trail
  const paymentId = await createPayment({
    userId,
    userEmail: "", // Will be filled if needed
    courseIds,
    amount: 0,
    currency: "TND",
    status: "success",
    rawResponse: { manualGrant: true, reason },
  });

  // Initialize progress for each course
  for (const courseId of courseIds) {
    await initializeProgress(userId, courseId);
    await incrementEnrollment(courseId);
  }

  return paymentId;
}

/**
 * Check if user has purchased a course
 */
export async function hasUserPurchasedCourse(
  userId: string,
  courseId: string
): Promise<boolean> {
  const q = query(
    collection(db, COLLECTIONS.PAYMENTS),
    where("userId", "==", userId),
    where("status", "==", "success")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.some((doc) => {
    const payment = doc.data() as Payment;
    return payment.courseIds.includes(courseId);
  });
}

/**
 * Get payment statistics
 */
export async function getPaymentStats(options?: {
  startDate?: Date;
  endDate?: Date;
}): Promise<{
  totalRevenue: number;
  transactionCount: number;
  successRate: number;
  averageOrderValue: number;
}> {
  const constraints = [where("status", "==", "success")];

  if (options?.startDate) {
    constraints.push(where("completedAt", ">=", options.startDate));
  }

  if (options?.endDate) {
    constraints.push(where("completedAt", "<=", options.endDate));
  }

  const q = query(collection(db, COLLECTIONS.PAYMENTS), ...constraints);
  const snapshot = await getDocs(q);

  const payments = snapshot.docs.map((doc) => doc.data() as Payment);

  // Get total count including failed for success rate
  const allPaymentsQuery = query(collection(db, COLLECTIONS.PAYMENTS));
  const allPaymentsSnapshot = await getDocs(allPaymentsQuery);
  const totalPayments = allPaymentsSnapshot.size;

  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const transactionCount = payments.length;
  const successRate =
    totalPayments > 0
      ? Math.round((transactionCount / totalPayments) * 100)
      : 0;
  const averageOrderValue =
    transactionCount > 0 ? Math.round(totalRevenue / transactionCount) : 0;

  return {
    totalRevenue,
    transactionCount,
    successRate,
    averageOrderValue,
  };
}
