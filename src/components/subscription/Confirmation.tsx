import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useReceipt } from "@/hooks/useReceipt";
import ReceiptCard from "./ReceiptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const receiptId = searchParams.get('receipt_id') || undefined;
  const { data: receipt, loading: receiptLoading, error } = useReceipt(receiptId);
  const { user } = useAuth();
  const [checkingPremium, setCheckingPremium] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    document.title = "Payment Confirmation - Ignitia";
  }, []);

  // Poll profile-status to check if premium is active
  useEffect(() => {
    const checkPremiumStatus = async () => {
      if (!user) {
        setCheckingPremium(false);
        return;
      }

      const SUPABASE_URL = 'https://jkiwobwsygxsgsywwcuf.supabase.co';
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      // Poll up to 5 times with 2-second delays
      for (let i = 0; i < 5; i++) {
        console.log(`Checking premium status (attempt ${i + 1}/5)...`);
        try {
          const statusRes = await fetch(
            `${SUPABASE_URL}/functions/v1/profile-status?userId=${user.id}`,
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              }
            }
          );

          if (statusRes.ok) {
            const statusData = await statusRes.json();
            const premium = !!statusData?.is_premium;
            const until = statusData?.premium_until ? new Date(statusData.premium_until) : null;
            const notExpired = !until || until > new Date();

            if (premium && notExpired) {
              console.log('User is now premium!');
              setIsPremium(true);
              setCheckingPremium(false);
              toast.success("Payment successful! Your subscription is now active.", { id: "pay" });
              return;
            }
          }
        } catch (err) {
          console.error('Error checking premium status:', err);
        }

        // Wait 2 seconds before next attempt (except on last iteration)
        if (i < 4) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      // After all attempts, if still not premium
      console.warn('Premium status not confirmed after polling');
      setCheckingPremium(false);
      toast.error("Payment failed. Please try again.", { id: "pay" });
    };

    checkPremiumStatus();

    // Dismiss all toasts on unmount
    return () => {
      toast.dismiss();
    };
  }, [user]);

  // Show loading state while checking premium status
  if (checkingPremium || receiptLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="rounded-2xl border bg-card/60">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/20 p-3">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              </div>
              <div>
                <CardTitle className="text-xl">Processing Your Subscription</CardTitle>
                <CardDescription className="mt-2">
                  Please wait while we confirm your payment with our payment processor...
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Show failure if premium check failed
  if (!isPremium) {
    return (
      <div className="max-w-3xl mx-auto">
        <Card className="rounded-2xl border bg-card/60">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-destructive/20 p-3">
                <XCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-xl">Subscription Failed</CardTitle>
                <CardDescription className="mt-2">
                  We couldn't confirm your subscription. If the payment went through, please refresh this page or contact support.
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
