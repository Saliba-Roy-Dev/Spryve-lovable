import { useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useReceipt } from "@/hooks/useReceipt";
import ReceiptCard from "./ReceiptCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export const Confirmation = () => {
  const [searchParams] = useSearchParams();
  const receiptId = searchParams.get('receipt_id') || undefined;
  const { data: receipt, loading, error } = useReceipt(receiptId);

  useEffect(() => {
    document.title = "Payment Confirmation - Ignitia";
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
                <AlertCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-xl">Receipt Not Found</CardTitle>
                <CardDescription className="mt-2">
                  We're finalizing your receipt. Please refresh in a few seconds. If the issue persists,
                  check your email for the payment confirmation or contact support.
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
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <ReceiptCard receipt={receipt} />
      
      <div className="mt-6 flex justify-center">
        <Button asChild size="lg">
          <Link to="/dashboard">Go to Dashboard</Link>
        </Button>
      </div>
    </div>
  );
};
