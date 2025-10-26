import { useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useReceipt } from "@/hooks/useReceipt";
import ReceiptCard from "./ReceiptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const receiptId = searchParams.get('receipt_id') || undefined;
  const { data: receipt, loading, error } = useReceipt(receiptId);

  useEffect(() => {
    document.title = "Payment Confirmation - Ignitia";
  }, []);

  // Show toast based on receipt status - only once per mount
  useEffect(() => {
    if (!loading) {
      if (receipt) {
        toast.dismiss("pay");
        toast.success("Payment successful! Your plan is now active.", { id: "pay" });
      } else {
        toast.dismiss("pay");
        toast.error("Payment failed. Please try again.", { id: "pay" });
      }
    }
  }, [receipt, loading]);

  // Dismiss all toasts on unmount
  useEffect(() => {
    return () => {
      toast.dismiss();
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !receipt) {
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
                  We couldn't complete your payment. {loading ? 'Still checking...' : 'Please try again or contact support if the issue persists.'}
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
