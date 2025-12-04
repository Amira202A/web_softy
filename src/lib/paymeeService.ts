import type { Course, Promotion } from "@/types";

// ============================================
// Paymee Integration Types
// ============================================

interface PaymeeInitRequest {
  vendor: string;
  amount: number;
  note: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  // return_url: string;
  // cancel_url: string;
  webhook_url?: string;
  order_id?: string;
}

interface PaymeeInitResponse {
  status: boolean;
  message: string;
  code: number;
  data: {
    token: string;
    payment_url: string;
  };
}

interface PaymeeCheckResponse {
  status: boolean;
  message: string;
  code: number;
  data: {
    payment_status: boolean;
    token: string;
    amount: number;
    transaction_id?: string;
    buyer_id?: string;
    payment_date?: string;
  };
}

// ============================================
// Service Configuration
// ============================================

const PAYMEE_API_URL =
  import.meta.env.VITE_PAYMEE_SANDBOX === "true"
    ? "https://sandbox.paymee.tn/api/v2"
    : "https://app.paymee.tn/api/v2";

const PAYMEE_API_KEY = import.meta.env.VITE_PAYMEE_API_KEY || "";
const PAYMEE_VENDOR_ID = import.meta.env.VITE_PAYMEE_VENDOR_ID || "";

// ============================================
// Payment Initialization
// ============================================

export interface InitiatePaymentParams {
  courses: Course[];
  totalAmount: number;
  discountAmount?: number;
  promotionId?: string;
  promotionCode?: string;
  promotion?: Promotion;
  userEmail: string;
  userName: string;
  userId: string;
}

export interface InitiatePaymentResult {
  paymentUrl: string;
  token: string;
  paymentId: string;
}

export async function initiatePayment(
  params: InitiatePaymentParams
): Promise<InitiatePaymentResult> {
  const { courses, totalAmount, userEmail, userName, userId } = params;

  // Generate unique order ID
  const orderId = `LMS_${userId}_${Date.now()}`;

  // Parse name into first/last
  const nameParts = userName.split(" ");
  const firstName = nameParts[0] || "User";
  const lastName = nameParts.slice(1).join(" ") || "LMS";

  // Build request
  const request: PaymeeInitRequest = {
    vendor: PAYMEE_VENDOR_ID,
    amount: totalAmount,
    note: `Achat de ${courses.length} cours: ${courses.map((c) => c.title).join(", ")}`,
    first_name: firstName,
    last_name: lastName,
    email: userEmail,
    // return_url: `${import.meta.env.VITE_APP_URL}/checkout/success`,
    // cancel_url: `${import.meta.env.VITE_APP_URL}/checkout/cancel`,
    // webhook_url: `${import.meta.env.VITE_APP_URL}/api/payment/webhook`,
    webhook_url: "https://example.com",
    order_id: orderId,
  };

  try {
    const response = await fetch(`${PAYMEE_API_URL}/payments/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${PAYMEE_API_KEY}`,
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`Payment initialization failed: ${response.statusText}`);
    }

    const data: PaymeeInitResponse = await response.json();

    console.log(data)
    if (!data.status) {
      throw new Error(data.message || "Payment initialization failed");
    }

    return {
      paymentUrl: data.data.payment_url,
      token: data.data.token,
      paymentId: orderId,
    };
  } catch (error) {
    console.error("Paymee initialization error:", error);
    throw error;
  }
}

// ============================================
// Payment Status Check
// ============================================

export interface PaymentStatusResult {
  success: boolean;
  transactionId?: string;
  amount?: number;
  paymentDate?: string;
  error?: string;
}

export async function checkPaymentStatus(
  token: string
): Promise<PaymentStatusResult> {
  try {
    const response = await fetch(`${PAYMEE_API_URL}/payments/${token}/check`, {
      method: "GET",
      headers: {
        Authorization: `Token ${PAYMEE_API_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Payment status check failed: ${response.statusText}`);
    }

    const data: PaymeeCheckResponse = await response.json();

    return {
      success: data.data.payment_status,
      transactionId: data.data.transaction_id ?? "",
      amount: data.data.amount,
      paymentDate: data.data.payment_date ?? "",
    };
  } catch (error) {
    console.error("Paymee status check error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// ============================================
// Price Calculation
// ============================================

export function calculateDiscount(
  originalPrice: number,
  promotion: Promotion
): { discountAmount: number; finalPrice: number } {
  let discountAmount = 0;

  switch (promotion.discountType) {
    case "percentage":
      discountAmount = Math.round(
        (originalPrice * (promotion.discountValue || 0)) / 100
      );
      break;
    case "fixed":
      discountAmount = Math.min(promotion.discountValue || 0, originalPrice);
      break;
    case "free":
      discountAmount = originalPrice;
      break;
  }

  const finalPrice = Math.max(0, originalPrice - discountAmount);

  return { discountAmount, finalPrice };
}

export function calculateCartTotal(
  courses: Course[],
  promotion?: Promotion
): { subtotal: number; discountAmount: number; total: number } {
  const subtotal = courses.reduce(
    (sum, course) => sum + (course.price || 0),
    0
  );

  if (!promotion) {
    return { subtotal, discountAmount: 0, total: subtotal };
  }

  // Check if promotion applies to these courses
  const applicableCourses = courses.filter((course) => {
    if (promotion.appliesTo === "all") return true;
    if (promotion.appliesTo === "paid") return course.type === "paid";
    if (promotion.appliesTo === "specific") {
      return promotion.courseIds?.includes(course.id);
    }
    return false;
  });

  const applicableSubtotal = applicableCourses.reduce(
    (sum, course) => sum + (course.price || 0),
    0
  );

  const { discountAmount } = calculateDiscount(applicableSubtotal, promotion);
  const total = Math.max(0, subtotal - discountAmount);

  return { subtotal, discountAmount, total };
}

// ============================================
// Payment Simulation (for development)
// ============================================

export async function simulatePayment(
  _params: InitiatePaymentParams
): Promise<InitiatePaymentResult> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const token = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    paymentUrl: `${import.meta.env.VITE_APP_URL}/checkout/simulate?token=${token}`,
    token,
    paymentId: `SIM_${Date.now()}`,
  };
}

export async function simulatePaymentSuccess(
  _token: string
): Promise<PaymentStatusResult> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    success: true,
    transactionId: `TXN_${Date.now()}`,
    amount: 100,
    paymentDate: new Date().toISOString(),
  };
}
