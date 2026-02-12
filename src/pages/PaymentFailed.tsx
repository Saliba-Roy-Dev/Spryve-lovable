import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, Home, RefreshCw, Loader2, CheckCircle2 } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const SUCCESS_STATUSES = ["completed", "paid", "succeeded"];
const POLL_INTERVAL = 4000;
const MAX_POLLS = 8; // ~32 seconds total

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const paymentId = searchParams.get('paymentId');
  const status = searchParams.get('status');
  const error = searchParams.get('error');

  const [polling, setPolling] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [pollCount, setPollCount] = useState(0);

  // Determine if we should auto-poll (processing/pending status, not explicit failures)
  const isProcessing = status === 'processing' || status === 'pending' || status === 'purpl_unreachable';
  const isExplicitFailure = error === 'not_found' || error === 'no_reference' || 
    (status && (status.includes('fail') || status.includes('cancel') || status.includes('reject')));

  useEffect(() => {
    document.title = "Payment Failed - Spryve";
  }, []);

  const checkPaymentStatus = useCallback(async () => {
    if (!paymentId) return false;
    
    try {
      const { data, error: fetchError } = await supabase
        .from('payments')
        .select('status')
        .eq('id', paymentId)
        .maybeSingle();

      if (fetchError || !data) return false;

      if (SUCCESS_STATUSES.includes(data.status)) {
        setResolved(true);
        return true;
      }
    } catch {
      // ignore
    }
    return false;
  }, [paymentId]);

  // Auto-poll for processing payments
  useEffect(() => {
    if (!isProcessing || isExplicitFailure || !paymentId) return;
    
    setPolling(true);
    let cancelled = false;
    let count = 0;

    const poll = async () => {
      while (count < MAX_POLLS && !cancelled) {
        count++;
        setPollCount(count);
        const success = await checkPaymentStatus();
        if (success || cancelled) break;
        await new Promise(r => setTimeout(r, POLL_INTERVAL));
      }
      if (!cancelled) setPolling(false);
    };

    poll();
    return () => { cancelled = true; };
  }, [isProcessing, isExplicitFailure, paymentId, checkPaymentStatus]);

  // Manual retry
  const handleRetryCheck = async () => {
    setPolling(true);
    setPollCount(0);
    let count = 0;
    while (count < MAX_POLLS) {
      count++;
      setPollCount(count);
      const success = await checkPaymentStatus();
      if (success) break;
      await new Promise(r => setTimeout(r, POLL_INTERVAL));
    }
    setPolling(false);
  };

  const getErrorMessage = () => {
    if (error === 'profile_update') {
      return 'Payment was processed but we couldn\'t update your account. Please contact support.';
    }
    if (error === 'exception') {
      return 'An unexpected error occurred during verification. Your payment may still be processing.';
    }
    if (status === 'processing' || status === 'purpl_unreachable') {
      return 'Your payment is still being processed. This can take a moment.';
    }
    if (status) {
      return `Payment status: ${status}. Please try again or contact support if the issue persists.`;
    }
    return 'There was an issue processing your payment. Please try again.';
  };

  // Resolved state — payment actually succeeded
  if (resolved) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center" style={{ paddingTop: 'calc(5rem + 4rem)' }}>
          <div className="max-w-lg w-full">
            <div className="bg-card/50 border border-border rounded-2xl p-8 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center animate-in fade-in zoom-in duration-500">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold">Payment Successful!</h1>
                <p className="text-muted-foreground text-lg">
                  Your premium subscription is now active.
                </p>
              </div>
              <div className="flex flex-col gap-3 pt-4">
                <Button
                  size="lg"
                  className="w-full gap-2"
                  onClick={() => navigate('/dashboard')}
                >
                  <Home className="h-5 w-5" />
                  Go to Dashboard
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Polling / processing state
  if (polling) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center" style={{ paddingTop: 'calc(5rem + 4rem)' }}>
          <div className="max-w-lg w-full">
            <div className="bg-card/50 border border-border rounded-2xl p-8 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold">Processing Payment…</h1>
                <p className="text-muted-foreground text-lg">
                  We're verifying your payment with the provider. This may take a moment.
                </p>
              </div>
              <div className="text-xs text-muted-foreground">
                Checking… ({pollCount}/{MAX_POLLS})
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Final failure state
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center" style={{ paddingTop: 'calc(5rem + 4rem)' }}>
        <div className="max-w-lg w-full">
          <div className="bg-card/50 border border-border rounded-2xl p-8 text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">Payment Not Completed</h1>
              <p className="text-muted-foreground text-lg">
                {getErrorMessage()}
              </p>
            </div>
            
            {paymentId && (
              <div className="bg-muted/30 rounded-lg p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Reference:</span>
                  <span className="font-mono">{paymentId.slice(0, 8)}...</span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-4">
              {paymentId && (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={handleRetryCheck}
                >
                  <RefreshCw className="h-5 w-5" />
                  Check Again
                </Button>
              )}
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={() => navigate('/subscription')}
              >
                Try Again
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full gap-2"
                onClick={() => navigate('/dashboard')}
              >
                <Home className="h-5 w-5" />
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentFailed;
