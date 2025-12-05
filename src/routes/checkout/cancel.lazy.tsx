import { createLazyFileRoute, Link, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { XCircle, ShoppingCart, ArrowLeft, HelpCircle } from "lucide-react";
import { useEffect } from "react";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useUpdatePaymentStatus } from "@/hooks/usePayment";
import { getPaymentByProviderRef } from "@/features/payments/paymentService";

export const Route = createLazyFileRoute("/checkout/cancel")({
  component: CheckoutCancelPage,
});

interface PaymentSearchParams {
  token?: string;
  payment_ref?: string;
}

function CheckoutCancelPage() {
  const search = useSearch({
    from: "/checkout/cancel",
  }) as PaymentSearchParams;
  const updatePaymentStatus = useUpdatePaymentStatus();

  // Update payment status to cancelled if token is provided
  useEffect(() => {
    const cancelPayment = async () => {
      const token = search?.token || search?.payment_ref;
      if (!token) return;

      try {
        const payment = await getPaymentByProviderRef(token);
        if (payment && payment.status === "pending") {
          await updatePaymentStatus.mutateAsync({
            paymentId: payment.id,
            status: "cancelled",
          });
        }
      } catch (error) {
        console.error("Failed to cancel payment:", error);
      }
    };

    cancelPayment();
  }, [search?.token, search?.payment_ref, updatePaymentStatus]);

  return (
    <PublicLayout>
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="text-center overflow-hidden">
            <div className="bg-linear-to-r from-slate-500 to-slate-600 py-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="h-20 w-20 rounded-full bg-white flex items-center justify-center mx-auto shadow-lg"
              >
                <XCircle className="h-12 w-12 text-slate-500" />
              </motion.div>
            </div>

            <CardContent className="p-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h1 className="text-2xl font-bold mb-2">Payment Cancelled</h1>

                <p className="text-muted-foreground mb-6">
                  Your payment was cancelled. Don't worry - your cart items are
                  still saved and you can complete your purchase whenever you're
                  ready.
                </p>

                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium mb-2">Having trouble?</h3>
                  <p className="text-sm text-muted-foreground text-left">
                    If you experienced any issues during checkout, please don't
                    hesitate to contact our support team. We're here to help!
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Link to="/cart" className="flex-1">
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Return to Cart
                    </Button>
                  </Link>
                  <Link to="/courses" className="flex-1">
                    <Button variant="outline" className="w-full">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Continue Shopping
                    </Button>
                  </Link>
                </div>

                <div className="mt-6 pt-6 border-t">
                  <a
                    href="mailto:support@Softy Education.com"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Need help? Contact Support
                  </a>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </PublicLayout>
  );
}

export default CheckoutCancelPage;
