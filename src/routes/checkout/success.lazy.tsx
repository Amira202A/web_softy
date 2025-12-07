import { createLazyFileRoute, Link, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CheckCircle,
  BookOpen,
  ArrowRight,
  PartyPopper,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PublicLayout } from "@/components/layouts/PublicLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { checkPaymentStatus } from "@/lib/paymeeService";
import { useAuth } from "@/hooks/useAuth";
import { useCompletePayment } from "@/hooks/usePayment";
import { getPaymentByProviderRef } from "@/features/payments/paymentService";

export const Route = createLazyFileRoute("/checkout/success")({
  component: CheckoutSuccessPage,
});

interface PaymentSearchParams {
  payment_token?: string;
  payment_ref?: string;
}

function CheckoutSuccessPage() {
  const { user } = useAuth();
  const search = useSearch({
    from: "/checkout/success",
  }) as PaymentSearchParams;
  const completePaymentMutation = useCompletePayment();

  const [isVerifying, setIsVerifying] = useState(true);
  const [_paymentVerified, setPaymentVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      const token = search?.payment_token;
      const paymentRef = search?.payment_ref;
      const paymeeToken = token || paymentRef;

      if (!paymeeToken) {
        // No token means direct access - assume success for demo
        setPaymentVerified(true);
        setIsVerifying(false);
        return;
      }

      try {
        // Check payment status with Paymee
        const status = await checkPaymentStatus(paymeeToken);

        if (status.success) {
          setPaymentVerified(true);
          setTransactionId(status.transactionId ?? null);

          // Find the payment record by provider ref and complete it
          try {
            const payment = await getPaymentByProviderRef(paymeeToken);

            if (payment && payment.status === "pending") {
              // Complete payment and unlock courses
              await completePaymentMutation.mutateAsync({
                paymentId: payment.id,
                providerRef: status.transactionId || paymeeToken,
                rawResponse: { paymeeStatus: status },
              });
            }
          } catch (paymentError) {
            console.error("Failed to complete payment record:", paymentError);
            // Don't fail the whole flow if payment record update fails
          }
        } else {
          setError(status.error || "Payment verification failed");
        }
      } catch (err) {
        console.error("Payment verification error:", err);
        setError("Failed to verify payment status");
      } finally {
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [search?.token, search?.payment_ref, user?.id, completePaymentMutation]);

  if (isVerifying) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <Loader2 className="h-12 w-12 animate-spin mx-auto text-indigo-600 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Verifying Payment...</h2>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment.
            </p>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-lg w-full"
          >
            <Card className="text-center">
              <CardContent className="p-8">
                <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Verification Failed</h1>
                <p className="text-muted-foreground mb-6">{error}</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={() => window.location.reload()}
                    variant="outline"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Try Again
                  </Button>
                  <Link to="/student/courses">
                    <Button>Go to My Courses</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full"
        >
          <Card className="text-center overflow-hidden">
            <div className="bg-linear-to-r from-emerald-500 to-teal-500 py-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="h-20 w-20 rounded-full bg-white flex items-center justify-center mx-auto shadow-lg"
              >
                <CheckCircle className="h-12 w-12 text-emerald-500" />
              </motion.div>
            </div>

            <CardContent className="p-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center justify-center gap-2 mb-4">
                  <PartyPopper className="h-6 w-6 text-amber-500" />
                  <h1 className="text-2xl font-bold">Payment Successful!</h1>
                  <PartyPopper className="h-6 w-6 text-amber-500 scale-x-[-1]" />
                </div>

                <p className="text-muted-foreground mb-6">
                  Thank you for your purchase! You now have access to your new
                  courses. Start learning right away!
                </p>

                {transactionId && (
                  <div className="bg-muted/50 rounded-lg p-3 mb-6 text-sm">
                    <span className="text-muted-foreground">
                      Transaction ID:{" "}
                    </span>
                    <span className="font-mono font-medium">
                      {transactionId}
                    </span>
                  </div>
                )}

                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <h3 className="font-medium mb-2">What&apos;s next?</h3>
                  <ul className="text-sm text-muted-foreground space-y-2 text-left">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>
                        Your courses are now available in your dashboard
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>
                        A confirmation email has been sent to your inbox
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>
                        You have lifetime access to all purchased content
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Link to="/student/courses" className="flex-1">
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Start Learning
                    </Button>
                  </Link>
                  <Link to="/courses" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Browse More Courses
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </PublicLayout>
  );
}

export default CheckoutSuccessPage;
