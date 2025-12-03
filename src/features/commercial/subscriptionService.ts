import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  SubscriptionPlan,
  CreateSubscriptionPlanInput,
  UpdateSubscriptionPlanInput,
  UserSubscription,
  CreateUserSubscriptionInput,
  UpdateUserSubscriptionInput,
} from "@/types";

// ============================================
// Subscription Plan Service
// ============================================

/**
 * Get a subscription plan by ID
 */
export async function getSubscriptionPlan(
  planId: string
): Promise<SubscriptionPlan | null> {
  const docRef = doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as SubscriptionPlan;
}

/**
 * List all subscription plans
 */
export async function listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  const q = query(
    collection(db, COLLECTIONS.SUBSCRIPTION_PLANS),
    orderBy("order", "asc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as SubscriptionPlan[];
}

/**
 * Get active subscription plans
 */
export async function getActiveSubscriptionPlans(): Promise<
  SubscriptionPlan[]
> {
  const q = query(
    collection(db, COLLECTIONS.SUBSCRIPTION_PLANS),
    where("active", "==", true),
    orderBy("order", "asc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as SubscriptionPlan[];
}

/**
 * Create a subscription plan
 */
export async function createSubscriptionPlan(
  data: CreateSubscriptionPlanInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, customId)
    : doc(collection(db, COLLECTIONS.SUBSCRIPTION_PLANS));

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update a subscription plan
 */
export async function updateSubscriptionPlan(
  planId: string,
  data: UpdateSubscriptionPlanInput
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Delete a subscription plan
 */
export async function deleteSubscriptionPlan(planId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId));
}

/**
 * Toggle subscription plan active status
 */
export async function toggleSubscriptionPlanStatus(
  planId: string,
  active: boolean
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, planId), {
    active,
    updatedAt: serverTimestamp(),
  });
}

// ============================================
// User Subscription Service
// ============================================

/**
 * Get a user's active subscription
 */
export async function getUserSubscription(
  userId: string
): Promise<UserSubscription | null> {
  const q = query(
    collection(db, COLLECTIONS.USER_SUBSCRIPTIONS),
    where("userId", "==", userId),
    where("active", "==", true)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  // Return the first active subscription
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as UserSubscription;
}

/**
 * Get all subscriptions for a user
 */
export async function getUserSubscriptionHistory(
  userId: string
): Promise<UserSubscription[]> {
  const q = query(
    collection(db, COLLECTIONS.USER_SUBSCRIPTIONS),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as UserSubscription[];
}

/**
 * Create a user subscription
 */
export async function createUserSubscription(
  data: CreateUserSubscriptionInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.USER_SUBSCRIPTIONS, customId)
    : doc(collection(db, COLLECTIONS.USER_SUBSCRIPTIONS));

  await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update a user subscription
 */
export async function updateUserSubscription(
  subscriptionId: string,
  data: UpdateUserSubscriptionInput
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.USER_SUBSCRIPTIONS, subscriptionId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Cancel a user subscription
 */
export async function cancelUserSubscription(
  subscriptionId: string
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.USER_SUBSCRIPTIONS, subscriptionId), {
    renewalStatus: "canceled",
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deactivate expired subscriptions
 */
export async function deactivateExpiredSubscriptions(): Promise<number> {
  const now = new Date();

  const q = query(
    collection(db, COLLECTIONS.USER_SUBSCRIPTIONS),
    where("active", "==", true),
    where("endDate", "<", now)
  );

  const snapshot = await getDocs(q);
  let deactivatedCount = 0;

  for (const docSnapshot of snapshot.docs) {
    await updateDoc(doc(db, COLLECTIONS.USER_SUBSCRIPTIONS, docSnapshot.id), {
      active: false,
      updatedAt: serverTimestamp(),
    });
    deactivatedCount++;
  }

  return deactivatedCount;
}

/**
 * Check if user has an active subscription
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  const subscription = await getUserSubscription(userId);
  if (!subscription) return false;

  const endDate =
    subscription.endDate instanceof Date
      ? subscription.endDate
      : (subscription.endDate as { toDate: () => Date }).toDate();

  return endDate > new Date();
}

/**
 * Subscribe user to a plan
 */
export async function subscribeUserToPlan(
  userId: string,
  planId: string,
  paymentId?: string
): Promise<string> {
  const plan = await getSubscriptionPlan(planId);
  if (!plan) {
    throw new Error("Plan not found");
  }

  // Cancel any existing active subscription
  const existingSubscription = await getUserSubscription(userId);
  if (existingSubscription) {
    await updateUserSubscription(existingSubscription.id, {
      active: false,
    });
  }

  // Create new subscription
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + plan.durationDays);

  const subscriptionData: CreateUserSubscriptionInput = {
    userId,
    planId,
    planName: plan.name,
    startDate,
    endDate,
    active: true,
    renewalStatus: "none",
  };

  if (paymentId) {
    subscriptionData.paymentId = paymentId;
  }

  const subscriptionId = await createUserSubscription(subscriptionData);

  return subscriptionId;
}
