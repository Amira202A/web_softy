import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Trash2, Tag, ShoppingCart, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/useCart";
import { useIsAuthenticated } from "@/hooks/useAuth";
import { staggerContainer, staggerItem } from "@/utils/animationVariants";
import { formatPrice } from "@/utils/formatters";
import { validatePromotionCodeForCart } from "@/features/commercial/promotionService";

export const Route = createLazyFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const {
    cart,
    subtotal,
    discountAmount,
    total,
    promotionCode,
    isLoading,
    removeFromCart,
    clearCart,
    applyPromotion,
    removePromotion,
    isRemovingFromCart,
  } = useCart();
  const isAuthenticated = useIsAuthenticated();
  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;

    setIsApplyingPromo(true);
    setPromoError(null);

    try {
      const code = promoInput.trim().toUpperCase();
      const result = await validatePromotionCodeForCart(code, cart);

      if (!result.valid || !result.promotion) {
        setPromoError(result.error || "Invalid or expired promo code");
      } else {
        applyPromotion(code, result.promotion.id, result.discountAmount || 0);
        setPromoInput("");
      }
    } catch {
      setPromoError("Failed to apply promo code");
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleRemovePromo = async () => {
    await removePromotion();
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container py-8 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </PublicLayout>
    );
  }

  if (cart.length === 0) {
    return (
      <PublicLayout>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="container py-16 text-center"
        >
          <div className="max-w-md mx-auto">
            <div className="h-24 w-24 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <ShoppingCart className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
            <p className="text-muted-foreground mb-8">
              Browse our courses and find something you'd like to learn!
            </p>
            <Link to="/courses">
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                Browse Courses
              </Button>
            </Link>
          </div>
        </motion.div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="container py-8"
      >
        <motion.h1 variants={staggerItem} className="text-3xl font-bold mb-8">
          Shopping Cart ({cart.length} {cart.length === 1 ? "item" : "items"})
        </motion.h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <motion.div
            variants={staggerItem}
            className="lg:col-span-2 space-y-4"
          >
            {cart.map((item) => (
              <Card key={item.courseId}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-32 aspect-video rounded-lg overflow-hidden shrink-0 bg-muted">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.courseTitle}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to="/courses/$courseId"
                        params={{ courseId: item.courseId }}
                        className="font-semibold hover:text-indigo-600 transition-colors line-clamp-2"
                      >
                        {item.courseTitle}
                      </Link>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold">{formatPrice(item.price)}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 mt-2"
                        onClick={() => removeFromCart(item.courseId)}
                        disabled={isRemovingFromCart}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:text-red-700"
                onClick={() => clearCart()}
              >
                Clear Cart
              </Button>
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div variants={staggerItem}>
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Promo Code */}
                <div className="space-y-2">
                  {promotionCode ? (
                    <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                        <Tag className="h-4 w-4" />
                        <span className="font-medium">{promotionCode}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemovePromo}
                        className="h-8 px-2 text-emerald-700 hover:text-emerald-800"
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Promo code"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          onClick={handleApplyPromo}
                          disabled={isApplyingPromo || !promoInput.trim()}
                        >
                          {isApplyingPromo ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Apply"
                          )}
                        </Button>
                      </div>
                      {promoError && (
                        <p className="text-sm text-red-600">{promoError}</p>
                      )}
                    </>
                  )}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-emerald-600">
                      <span>Discount</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                {isAuthenticated ? (
                  <Link to="/checkout" className="block">
                    <Button
                      className="w-full bg-indigo-600 hover:bg-indigo-700"
                      size="lg"
                    >
                      Proceed to Checkout
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                ) : (
                  <div className="space-y-3">
                    <Link to="/login" className="block">
                      <Button
                        className="w-full bg-indigo-600 hover:bg-indigo-700"
                        size="lg"
                      >
                        Login to Checkout
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                    <p className="text-xs text-center text-muted-foreground">
                      Don't have an account?{" "}
                      <Link
                        to="/signup"
                        className="text-indigo-600 hover:underline"
                      >
                        Sign up
                      </Link>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </PublicLayout>
  );
}
