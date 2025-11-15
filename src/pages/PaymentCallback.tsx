import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";

interface PaymentStatus {
  status: string;
  paid_at: string | null;
  amount_cents: number;
  currency: string;
  plan_key: string;
  receipt: {
    receipt_no: string;
    issued_at: string;
    line_description: string;
    amount_cents: number;
    currency: string;
    billing_name: string | null;
    billing_email: string | null;
  } | null;
}

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const orderId = searchParams.get('orderId');
  const urlStatus = searchParams.get('status');

  useEffect(() => {
    if (!orderId) {
      setError('No order ID provided');
      setLoading(false);
      return;
    }

    if (urlStatus === 'canceled') {
      setError('Payment was canceled');
      setLoading(false);
      return;
    }

    let attempts = 0;
    const maxAttempts = 30; // 30 * 2 = 60 seconds

    const pollPaymentStatus = async () => {
      attempts++;

      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          setError('Not authenticated');
          setLoading(false);
          return;
        }

        // Call payment-status edge function
        const SUPABASE_URL = "https://jkiwobwsygxsgsywwcuf.supabase.co";
        const url = `${SUPABASE_URL}/functions/v1/payment-status?orderId=${encodeURIComponent(orderId)}`;

        const statusResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!statusResponse.ok) {
          throw new Error('Failed to fetch payment status');
        }

        const data = await statusResponse.json();

        if (data.status === 'paid') {
          setPaymentStatus(data);
          setLoading(false);
        } else if (data.status === 'failed' || data.status === 'canceled') {
          setError('Payment failed');
          setLoading(false);
        } else if (attempts >= maxAttempts) {
          setError('Payment confirmation timeout. Please check your email or contact support.');
          setLoading(false);
        } else {
          // Continue polling
          setTimeout(pollPaymentStatus, 2000);
        }
      } catch (err: any) {
        console.error('Error polling payment status:', err);
        if (attempts >= maxAttempts) {
          setError('Unable to confirm payment. Please contact support if you were charged.');
          setLoading(false);
        } else {
          // Continue polling even on error
          setTimeout(pollPaymentStatus, 2000);
        }
      }
    };

    pollPaymentStatus();
  }, [orderId, urlStatus]);

  const formatCurrency = (cents: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
        <Card className="max-w-2xl w-full p-8">
          {loading && (
            <div className="text-center">
              <Loader2 className="h-16 w-16 animate-spin mx-auto mb-4 text-primary" />
              <h2 className="text-2xl font-bold mb-2">Confirming your payment...</h2>
              <p className="text-muted-foreground">
                Please wait while we verify your payment with our payment processor.
              </p>
            </div>
          )}

          {!loading && paymentStatus && paymentStatus.status === 'paid' && (
            <div className="text-center">
              <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-green-500" />
              <h2 className="text-3xl font-bold mb-2">Payment Successful!</h2>
              <p className="text-muted-foreground mb-6">
                Thank you for your purchase. Your subscription is now active.
              </p>

              {paymentStatus.receipt && (
                <Card className="p-6 mb-6 text-left bg-muted/50">
                  <h3 className="font-semibold text-lg mb-4">Payment Receipt</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Receipt No:</span>
                      <span className="font-mono font-semibold">{paymentStatus.receipt.receipt_no}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span>{formatDate(paymentStatus.receipt.issued_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Description:</span>
                      <span>{paymentStatus.receipt.line_description}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="font-semibold">Amount Paid:</span>
                      <span className="font-semibold">
                        {formatCurrency(paymentStatus.receipt.amount_cents, paymentStatus.receipt.currency)}
                      </span>
                    </div>
                  </div>
                </Card>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
                {paymentStatus.receipt && (
                  <Button variant="outline" onClick={() => navigate(`/receipt/${paymentStatus.receipt!.receipt_no}`)}>
                    View Full Receipt
                  </Button>
                )}
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="text-center">
              <XCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
              <h2 className="text-3xl font-bold mb-2">Payment Issue</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={() => navigate('/subscription')}>
                  Try Again
                </Button>
                <Button variant="outline" onClick={() => navigate('/contact')}>
                  Contact Support
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>

      <Footer />
    </div>
  );
}
