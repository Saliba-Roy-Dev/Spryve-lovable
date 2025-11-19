import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, XCircle, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function SubscriptionSuccess() {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('payment_id');
  const [status, setStatus] = useState<'loading' | 'success' | 'pending' | 'failed'>('loading');
  const [retryCount, setRetryCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Payment Processing - Ignitia";
  }, []);

  useEffect(() => {
    if (!paymentId) {
      setStatus('failed');
      return;
    }

    let pollInterval: ReturnType<typeof setInterval>;
    const maxRetries = 20; // Poll for up to 20 seconds

    const checkPaymentStatus = async () => {
      try {
        const { data: payment, error } = await supabase
          .from('payments')
          .select('status, plan_id, plans(name)')
          .eq('id', paymentId)
          .single();

        if (error) {
          console.error('Payment fetch error:', error);
          if (retryCount >= maxRetries) {
            setStatus('failed');
            clearInterval(pollInterval);
          }
          return;
        }

        if (payment.status === 'succeeded') {
          setStatus('success');
          toast({
            title: "Payment Successful!",
            description: "Your subscription is now active.",
          });
          clearInterval(pollInterval);
        } else if (payment.status === 'failed') {
          setStatus('failed');
          clearInterval(pollInterval);
        } else {
          // Still pending
          setStatus('pending');
          setRetryCount(prev => prev + 1);
          
          if (retryCount >= maxRetries) {
            setStatus('pending'); // Show pending message with manual refresh
            clearInterval(pollInterval);
          }
        }
      } catch (error) {
        console.error('Error checking payment:', error);
        setStatus('failed');
        clearInterval(pollInterval);
      }
    };

    // Initial check
    checkPaymentStatus();

    // Poll every second
    pollInterval = setInterval(checkPaymentStatus, 1000);

    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [paymentId, retryCount, toast]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 pt-[calc(var(--header-h)+4rem)]">
        <div className="max-w-2xl mx-auto">
          {status === 'loading' && (
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
                <CardTitle className="text-2xl">Processing Your Payment</CardTitle>
                <CardDescription>
                  Please wait while we confirm your payment...
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {status === 'success' && (
            <Card className="border-green-500/20">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
                <CardTitle className="text-2xl text-green-500">Payment Successful!</CardTitle>
                <CardDescription>
                  Your subscription is now active and you have full access to all features.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted rounded-lg p-4">
                  <h3 className="font-semibold mb-2">What's Next?</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                      <span>Access all premium programs and resources</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                      <span>Check your email for your receipt</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                      <span>Explore exclusive networking opportunities</span>
                    </li>
                  </ul>
                </div>
                <div className="flex gap-3">
                  <Button asChild className="flex-1">
                    <Link to="/programs">Browse Programs</Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1">
                    <Link to="/resources">View Resources</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {status === 'pending' && (
            <Card className="border-amber-500/20">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center mb-4">
                  <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
                </div>
                <CardTitle className="text-2xl text-amber-500">Payment Pending</CardTitle>
                <CardDescription>
                  Your payment is being processed. This may take a few moments.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-500/10 rounded-lg p-4 text-sm">
                  <p className="text-amber-700 dark:text-amber-300">
                    If this takes longer than expected, try refreshing the page. Your payment has been received and will be confirmed shortly.
                  </p>
                </div>
                <Button 
                  onClick={() => window.location.reload()} 
                  variant="outline"
                  className="w-full"
                >
                  Refresh Page
                </Button>
              </CardContent>
            </Card>
          )}

          {status === 'failed' && (
            <Card className="border-destructive/20">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
                <CardTitle className="text-2xl text-destructive">Payment Failed</CardTitle>
                <CardDescription>
                  We couldn't confirm your payment. Please try again or contact support.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <Button asChild className="flex-1">
                    <Link to="/subscription">Try Again</Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1">
                    <Link to="/contact">Contact Support</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
