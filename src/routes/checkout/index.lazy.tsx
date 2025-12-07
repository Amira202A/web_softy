import { createLazyFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  CreditCard,
  Shield,
  Lock,
  Check,
  Loader2,
  AlertCircle,
  X,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import {
  useValidatePromotionCode,
  useIncrementPromotionUsage,
} from "@/hooks/usePromotion";
import { useCreatePayment } from "@/hooks/usePayment";
import { initiatePayment } from "@/lib/paymeeService";
import { initializeProgress } from "@/features/progress";
import { incrementEnrollment } from "@/features/courses";
import { formatPrice } from "@/utils/currency";
import {
  staggerContainer,
  staggerItem,
  fadeSlideUp,
} from "@/utils/animationVariants";

export const Route = createLazyFileRoute("/checkout/")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, clearCart, total } = useCart();
  const { user } = useAuth();
  const validateCoupon = useValidatePromotionCode();
  const incrementPromoUsage = useIncrementPromotionUsage();
  const createPayment = useCreatePayment();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    discountType: "percentage" | "fixed" | "free";
    promotionId: string;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const subtotal = total;
  const discount = appliedCoupon
    ? appliedCoupon.discountType === "free"
      ? subtotal
      : appliedCoupon.discountType === "percentage"
        ? (subtotal * appliedCoupon.discount) / 100
        : appliedCoupon.discount
    : 0;
  const finalTotal = Math.max(0, subtotal - discount);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setCouponError(null);
    setIsValidatingCoupon(true);

    try {
      const result = await validateCoupon.mutateAsync({
        code: couponCode.trim(),
        cartItems: cart,
      });

      if (result.valid && result.promotion) {
        setAppliedCoupon({
          code: result.promotion.code || couponCode,
          discount: result.promotion.discountValue || 0,
          discountType: result.promotion.discountType,
          promotionId: result.promotion.id,
        });
      } else {
        setCouponError(result.error || "Invalid coupon code");
      }
    } catch {
      setCouponError("Failed to validate coupon code");
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }

    if (cart.length === 0) {
      setError("Your cart is empty");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Convert cart items to Course-like objects for payment
      const courses = cart.map((item) => ({
        id: item.courseId,
        title: item.courseTitle,
        price: item.price,
      })) as unknown as Array<{ id: string; title: string; price: number }>;

      // Initiate Paymee payment
      const paymentParams: Parameters<typeof initiatePayment>[0] = {
        courses: courses as unknown as Parameters<
          typeof initiatePayment
        >[0]["courses"],
        totalAmount: finalTotal,
        userEmail: user.email,
        userName: user.displayName || "Customer",
        userId: user.id,
      };

      if (discount > 0 && appliedCoupon) {
        paymentParams.discountAmount = discount;
        paymentParams.promotionId = appliedCoupon.promotionId;
        paymentParams.promotionCode = appliedCoupon.code;
      }

      const paymentResult = await initiatePayment(paymentParams);

      if (paymentResult.paymentUrl) {
        const courseIds = cart.map((item) => item.courseId);
        try {
          const paymentData: Parameters<typeof createPayment.mutateAsync>[0] = {
            userId: user.id,
            userEmail: user.email,
            courseIds,
            amount: finalTotal,
            originalAmount: subtotal,
            currency: "TND",
            status: "success",
            providerRef: paymentResult.token,
          };

          // Only add optional properties if they have values
          if (discount > 0) {
            paymentData.discountAmount = discount;
          }
          if (appliedCoupon?.promotionId) {
            paymentData.promotionId = appliedCoupon.promotionId;
          }
          if (appliedCoupon?.code) {
            paymentData.promotionCode = appliedCoupon.code;
          }

          await createPayment.mutateAsync(paymentData);

          // Initialize progress and increment enrollment for each course
          // (Doing this here since local return_url without HTTPS is not supported by Paymee)
          for (const courseId of courseIds) {
            try {
              await initializeProgress(user.id, courseId);
              await incrementEnrollment(courseId);
            } catch (progressErr) {
              console.error(
                "Failed to initialize progress for course:",
                courseId,
                progressErr
              );
            }
          }
        } catch (paymentErr) {
          console.error("Failed to create payment record:", paymentErr);
          // Continue with checkout even if payment record fails
        }

        // Increment promotion usage if a coupon was applied
        if (appliedCoupon?.promotionId) {
          try {
            await incrementPromoUsage.mutateAsync(appliedCoupon.promotionId);
          } catch (promoErr) {
            console.error("Failed to increment promotion usage:", promoErr);
            // Don't block checkout if this fails
          }
        }

        // Clear cart after successful payment initiation
        await clearCart();
        // Redirect to Paymee payment page
        window.location.href = paymentResult.paymentUrl;
      } else {
        setError("Failed to initiate payment. Please try again.");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred during checkout. Please try again."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md"
          >
            <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">
              Add some courses to your cart to proceed with checkout
            </p>
            <Link to="/courses">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                Browse Courses
              </Button>
            </Link>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="container mx-auto px-4 py-8 max-w-6xl"
      >
        {/* Header */}
        <motion.div variants={fadeSlideUp} className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Checkout</h1>
          <p className="text-muted-foreground">
            Complete your purchase securely
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <motion.div
            variants={staggerItem}
            className="lg:col-span-2 space-y-6"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Order Summary ({cart.length}{" "}
                  {cart.length === 1 ? "course" : "courses"})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.courseId}
                    className="flex gap-4 p-4 bg-muted/30 rounded-lg"
                  >
                    <img
                      src={
                        item.thumbnailUrl || "https://via.placeholder.com/100"
                      }
                      alt={item.courseTitle}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-medium line-clamp-1">
                        {item.courseTitle}
                      </h3>
                      <p className="text-lg font-bold text-indigo-600 mt-1">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFromCart(item.courseId)}
                      className="text-muted-foreground hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Coupon Code */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Tag className="h-4 w-4" />
                  Have a coupon?
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium">{appliedCoupon.code}</span>
                      <span className="text-emerald-600">
                        (
                        {appliedCoupon.discountType === "percentage"
                          ? `-${appliedCoupon.discount}%`
                          : appliedCoupon.discountType === "free"
                            ? "Free"
                            : `-${formatPrice(appliedCoupon.discount)}`}
                        )
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveCoupon}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1"
                      disabled={isValidatingCoupon}
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      disabled={!couponCode || isValidatingCoupon}
                    >
                      {isValidatingCoupon ? "Validating..." : "Apply"}
                    </Button>
                  </div>
                )}
                {couponError && (
                  <p className="text-sm text-red-500 mt-2">{couponError}</p>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Payment Section */}
          <motion.div variants={staggerItem} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Total</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-600">
                    <span>
                      Discount (
                      {appliedCoupon.discountType === "percentage"
                        ? `${appliedCoupon.discount}%`
                        : appliedCoupon.discountType === "free"
                          ? "Free"
                          : "Fixed"}
                      )
                    </span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-indigo-600">
                    {formatPrice(finalTotal)}
                  </span>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800 flex items-center gap-2 text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p className="text-sm">{error}</p>
                  </div>
                )}

                <Button
                  className="w-full bg-indigo-600 hover:bg-indigo-700 h-12 text-lg"
                  onClick={handleCheckout}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5 mr-2" />
                      Pay {formatPrice(finalTotal)}
                    </>
                  )}
                </Button>

                {!user && (
                  <p className="text-sm text-center text-muted-foreground">
                    Please{" "}
                    <Link
                      to="/login"
                      className="text-indigo-600 hover:underline"
                    >
                      log in
                    </Link>{" "}
                    to complete your purchase
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Security Info */}
            <Card className="bg-muted/30">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Lock className="h-4 w-4 text-emerald-600" />
                  <span>Secure SSL encryption</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Shield className="h-4 w-4 text-emerald-600" />
                  <span>30-day money-back guarantee</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Powered by Paymee</span>
                </div>
              </CardContent>
            </Card>

            {/* Payment Methods */}
            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-2">
                Accepted payment methods
              </p>
              <div className="flex justify-center gap-2">
                <div className="h-8 w-12 bg-muted rounded flex items-center justify-center text-xs font-medium">
                  VISA
                </div>
                <div className="h-8 w-12 bg-muted rounded flex items-center justify-center text-xs font-medium">
                  MC
                </div>
                <div className="h-8 w-12 bg-muted rounded flex items-center justify-center text-xs font-medium">
                  D17
                </div>
                <div className="h-8 w-12 bg-muted rounded flex items-center justify-center text-xs font-medium">
                  E-D
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* What's Included */}
        <motion.div variants={fadeSlideUp} className="mt-12">
          <h2 className="text-xl font-bold mb-6 text-center">
            What's Included
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: "📚",
                title: "Lifetime Access",
                desc: "Access your courses anytime, forever",
              },
              {
                icon: "📱",
                title: "Multi-Device",
                desc: "Learn on any device, anywhere",
              },
              {
                icon: "🎓",
                title: "Certificate",
                desc: "Get certified upon completion",
              },
              {
                icon: "💬",
                title: "Support",
                desc: "Q&A and community access",
              },
            ].map((item, i) => (
              <Card key={i} className="text-center">
                <CardContent className="p-4">
                  <span className="text-3xl mb-2 block">{item.icon}</span>
                  <h3 className="font-medium">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </PublicLayout>
  );
}

export default CheckoutPage;
