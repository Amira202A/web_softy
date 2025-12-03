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
  increment,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS } from "@/config/constants";
import type {
  Promotion,
  CreatePromotionInput,
  UpdatePromotionInput,
  Course,
  CartItem,
} from "@/types";

// ============================================
// Promotion Service
// ============================================

/**
 * Get a promotion by ID
 */
export async function getPromotion(
  promotionId: string
): Promise<Promotion | null> {
  const docRef = doc(db, COLLECTIONS.PROMOTIONS, promotionId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  return {
    id: docSnap.id,
    ...docSnap.data(),
  } as Promotion;
}

/**
 * Get a promotion by code
 */
export async function getPromotionByCode(
  code: string
): Promise<Promotion | null> {
  const q = query(
    collection(db, COLLECTIONS.PROMOTIONS),
    where("code", "==", code.toUpperCase())
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return null;
  }

  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Promotion;
}

/**
 * List all promotions
 */
export async function listPromotions(): Promise<Promotion[]> {
  const q = query(
    collection(db, COLLECTIONS.PROMOTIONS),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Promotion[];
}

/**
 * Get active promotions
 */
export async function getActivePromotions(): Promise<Promotion[]> {
  const now = new Date();

  const q = query(
    collection(db, COLLECTIONS.PROMOTIONS),
    where("active", "==", true),
    where("startDate", "<=", now)
  );

  const snapshot = await getDocs(q);

  // Filter by end date client-side (Firestore doesn't support multiple inequality filters)
  return snapshot.docs
    .map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    .filter((promo) => {
      const promotion = promo as Promotion;
      const endDate =
        promotion.endDate instanceof Date
          ? promotion.endDate
          : (promotion.endDate as { toDate: () => Date }).toDate();
      return endDate >= now;
    }) as Promotion[];
}

/**
 * Create a promotion
 */
export async function createPromotion(
  data: CreatePromotionInput,
  customId?: string
): Promise<string> {
  const docRef = customId
    ? doc(db, COLLECTIONS.PROMOTIONS, customId)
    : doc(collection(db, COLLECTIONS.PROMOTIONS));

  await setDoc(docRef, {
    ...data,
    code: data.code?.toUpperCase(),
    usedCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

/**
 * Update a promotion
 */
export async function updatePromotion(
  promotionId: string,
  data: UpdatePromotionInput
): Promise<void> {
  const updateData = {
    ...data,
    ...(data.code && { code: data.code.toUpperCase() }),
    updatedAt: serverTimestamp(),
  };

  await updateDoc(doc(db, COLLECTIONS.PROMOTIONS, promotionId), updateData);
}

/**
 * Delete a promotion
 */
export async function deletePromotion(promotionId: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.PROMOTIONS, promotionId));
}

/**
 * Toggle promotion active status
 */
export async function togglePromotionStatus(
  promotionId: string,
  active: boolean
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PROMOTIONS, promotionId), {
    active,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Validate and apply a promotion code
 */
export async function validatePromotionCode(
  code: string,
  courses: Course[]
): Promise<{
  valid: boolean;
  promotion?: Promotion;
  discountAmount?: number;
  error?: string;
}> {
  const promotion = await getPromotionByCode(code);

  if (!promotion) {
    return { valid: false, error: "Code promotionnel invalide" };
  }

  if (!promotion.active) {
    return { valid: false, error: "Cette promotion n'est plus active" };
  }

  const now = new Date();
  const startDate =
    promotion.startDate instanceof Date
      ? promotion.startDate
      : (promotion.startDate as { toDate: () => Date }).toDate();
  const endDate =
    promotion.endDate instanceof Date
      ? promotion.endDate
      : (promotion.endDate as { toDate: () => Date }).toDate();

  if (now < startDate) {
    return { valid: false, error: "Cette promotion n'a pas encore commencé" };
  }

  if (now > endDate) {
    return { valid: false, error: "Cette promotion a expiré" };
  }

  if (promotion.usageLimit && promotion.usedCount >= promotion.usageLimit) {
    return {
      valid: false,
      error: "Cette promotion a atteint sa limite d'utilisation",
    };
  }

  // Calculate applicable courses
  const applicableCourses = courses.filter((course) => {
    if (promotion.appliesTo === "all") return true;
    if (promotion.appliesTo === "paid") return course.type === "paid";
    if (promotion.appliesTo === "specific") {
      return promotion.courseIds?.includes(course.id);
    }
    return false;
  });

  if (applicableCourses.length === 0) {
    return {
      valid: false,
      error: "Cette promotion ne s'applique pas à ces cours",
    };
  }

  // Calculate discount
  const applicableTotal = applicableCourses.reduce(
    (sum, course) => sum + (course.price ?? 0),
    0
  );

  let discountAmount = 0;

  switch (promotion.discountType) {
    case "percentage":
      discountAmount = Math.round(
        (applicableTotal * (promotion.discountValue ?? 0)) / 100
      );
      break;
    case "fixed":
      discountAmount = Math.min(promotion.discountValue ?? 0, applicableTotal);
      break;
    case "free":
      discountAmount = applicableTotal;
      break;
  }

  return {
    valid: true,
    promotion,
    discountAmount,
  };
}

/**
 * Validate a promotion code for cart items
 * Simplified version that works with CartItem[] instead of Course[]
 */
export async function validatePromotionCodeForCart(
  code: string,
  cartItems: CartItem[]
): Promise<{
  valid: boolean;
  promotion?: Promotion;
  discountAmount?: number;
  error?: string;
}> {
  const promotion = await getPromotionByCode(code);

  if (!promotion) {
    return { valid: false, error: "Code promotionnel invalide" };
  }

  if (!promotion.active) {
    return { valid: false, error: "Cette promotion n'est plus active" };
  }

  const now = new Date();
  const startDate =
    promotion.startDate instanceof Date
      ? promotion.startDate
      : (promotion.startDate as { toDate: () => Date }).toDate();
  const endDate =
    promotion.endDate instanceof Date
      ? promotion.endDate
      : (promotion.endDate as { toDate: () => Date }).toDate();

  if (now < startDate) {
    return { valid: false, error: "Cette promotion n'a pas encore commencé" };
  }

  if (now > endDate) {
    return { valid: false, error: "Cette promotion a expiré" };
  }

  if (promotion.usageLimit && promotion.usedCount >= promotion.usageLimit) {
    return {
      valid: false,
      error: "Cette promotion a atteint sa limite d'utilisation",
    };
  }

  // For cart items, we filter based on specific course IDs if applicable
  const applicableItems = cartItems.filter((item) => {
    if (promotion.appliesTo === "all") return true;
    if (promotion.appliesTo === "paid") return item.price > 0;
    if (promotion.appliesTo === "specific") {
      return promotion.courseIds?.includes(item.courseId);
    }
    return false;
  });

  if (applicableItems.length === 0) {
    return {
      valid: false,
      error: "Cette promotion ne s'applique pas à ces cours",
    };
  }

  // Calculate discount
  const applicableTotal = applicableItems.reduce(
    (sum, item) => sum + item.price,
    0
  );

  let discountAmount = 0;

  switch (promotion.discountType) {
    case "percentage":
      discountAmount = Math.round(
        (applicableTotal * (promotion.discountValue ?? 0)) / 100
      );
      break;
    case "fixed":
      discountAmount = Math.min(promotion.discountValue ?? 0, applicableTotal);
      break;
    case "free":
      discountAmount = applicableTotal;
      break;
  }

  return {
    valid: true,
    promotion,
    discountAmount,
  };
}

/**
 * Increment promotion usage count
 */
export async function incrementPromotionUsage(
  promotionId: string
): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.PROMOTIONS, promotionId), {
    usedCount: increment(1),
    updatedAt: serverTimestamp(),
  });
}
