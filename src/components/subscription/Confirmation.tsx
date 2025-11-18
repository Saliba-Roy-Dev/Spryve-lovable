import { useEffect, useState, useMemo } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useReceipt } from "@/hooks/useReceipt";
import ReceiptCard from "./ReceiptCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

type PaymentState = "processing" | "success" | "failed";

export const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const receiptId = searchParams.get('receipt_id') || undefined;
  const { data: receipt, loading: receiptLoading } = useReceipt(receiptId);
  const { user } = useAuth();
  const [paymentState, setPaymentState] = useState<PaymentState>("processing");

  // Parse Purpl redirect parameters
  const { orderId, purplStatus } = useMemo(() => {
    return {
      orderId: searchParams.get("orderId") ?? undefined,
      purplStatus: searchParams.get("status") ?? searchParams.get("paymentStatus") ?? undefined,
    };
  }, [searchParams]);

  useEffect(() => {
    document.title = "Payment Confirmation - Ignitia";
  }, []);

  // Check Purpl status and upgrade subscription
  useEffect(() => {
    if (!user) {
      setPaymentState("failed");
      return;
    }

    const checkAndUpgrade = async () => {
      const normalized = purplStatus?.toUpperCase();
      const isSuccess =
        normalized &&
        ["AUTHORIZED", "CHARGED", "PAID", "SUCCESS"].includes(normalized);

      if (!isSuccess) {
        setPaymentState("failed");
        return;
      }

      // Payment successful per Purpl redirect - update user to premium
      try {
        console.log("Purpl payment successful, upgrading user to premium...");
        
        // Fetch plan_key from payments to determine subscription duration
        let planKey = "monthly"; // default fallback
        if (orderId) {
          const { data: paymentData, error: paymentError } = await supabase
            .from('payments')
            .select('metadata')
            .eq('provider_payment_id', orderId)
            .eq('provider', 'purpl')
            .maybeSingle();

          if (!paymentError && paymentData?.metadata) {
            planKey = (paymentData.metadata as any)?.plan_key || "monthly";
            console.log("Found plan_key:", planKey);
          }
        }

        // Calculate premium_until based on plan
        const premiumUntil = new Date();
        switch (planKey) {
          case "yearly":
            premiumUntil.setFullYear(premiumUntil.getFullYear() + 1);
            break;
          case "quarterly":
            premiumUntil.setMonth(premiumUntil.getMonth() + 3);
            break;
          case "monthly":
          default:
            premiumUntil.setMonth(premiumUntil.getMonth() + 1);
            break;
        }

        const { error } = await supabase
          .from('profiles')
          .update({
            is_premium: true,
            premium_until: premiumUntil.toISOString(),
          })
          .eq('id', user.id);

        if (error) {
          console.error('Failed to update premium status:', error);
          toast.error("Failed to activate subscription. Please contact support.");
          setPaymentState("failed");
          return;
        }

        console.log("User upgraded to premium successfully with plan:", planKey);
        setPaymentState("success");
        toast.success("Payment successful! Your subscription is now active.");

        // Send payment confirmation email
        try {
          const expiryDateFormatted = premiumUntil.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });

          const planNames: Record<string, string> = {
            monthly: 'Monthly Premium',
            quarterly: 'Quarterly Premium',
            yearly: 'Yearly Premium',
          };

          await supabase.functions.invoke('send-subscription-email', {
            body: {
              type: 'payment-confirmation',
              email: user.email,
              userName: user.user_metadata?.full_name || 'there',
              planName: planNames[planKey] || 'Premium',
              amount: 0, // Amount would come from payment data if available
              currency: 'USD',
              expiryDate: expiryDateFormatted,
            },
          });
          console.log("Payment confirmation email sent");
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the whole process if email fails
        }
      } catch (error) {
        console.error('Error upgrading subscription:', error);
        toast.error("Failed to activate subscription. Please contact support.");
        setPaymentState("failed");
      }
    };

    checkAndUpgrade();

    return () => {
      toast.dismiss();
    };
  }, [user, purplStatus, orderId]);

  // Show loading state while processing
  if (paymentState === "processing" || receiptLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="rounded-2xl border bg-card/60">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              </div>
              <div>
                <CardTitle className="text-xl">Processing Your Payment</CardTitle>
                <CardDescription className="mt-2">
                  Please wait while we confirm your payment...
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Show failure if payment failed
  if (paymentState === "failed") {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="rounded-2xl border bg-card/60">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-destructive/20 p-3">
                <XCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-xl">Payment Failed</CardTitle>
                <CardDescription className="mt-2">
                  We couldn't confirm your payment. If the payment went through, please refresh this page or contact support.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh
              </Button>
              <Button asChild>
                <Link to="/subscription">Try Again</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success state
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Success card */}
      <Card className="rounded-2xl border bg-card/60">
        <CardHeader>
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-green-500/20 p-3">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <CardTitle className="text-xl">Payment Successful!</CardTitle>
              <CardDescription className="mt-2">
                Your subscription is now active and you have full access to all features.
              </CardDescription>
              {orderId && (
                <CardDescription className="mt-1 text-xs">
                  Reference: {orderId}
                </CardDescription>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Receipt card */}
      <ReceiptCard receipt={receipt} />
      
      <div className="mt-6 flex justify-center">
        <Button asChild size="lg">
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
};
