import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, AlertCircle } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [processing, setProcessing] = useState(true);
  const [success, setSuccess] = useState(false);

  const status = searchParams.get('status');
  const reference = searchParams.get('ref');

  useEffect(() => {
    document.title = "Processing Payment - Ignitia";
  }, []);

  useEffect(() => {
    const processPayment = async () => {
      // Allow admin to bypass payment requirement
      if (isAdmin && !reference) {
        setProcessing(false);
        setSuccess(true);
        return;
      }

      if (!user || !reference) {
        setProcessing(false);
        return;
      }

      if (status === 'success') {
        try {
          // Create successful payment event
          await supabase.from('payment_events').insert({
            subscription_id: reference,
            user_id: user.id,
            method: 'CARD',
            status: 'succeeded',
            notes: 'Card payment completed via Purpl checkout',
          });

          // Update subscription status
          await supabase
            .from('subscriptions')
            .update({ status: 'active' })
            .eq('id', reference)
            .eq('user_id', user.id);

          setSuccess(true);
          
          // Redirect to success page after brief delay
          setTimeout(() => {
            navigate(`/dashboard?payment=success`);
          }, 2000);
        } catch (error) {
          console.error('Failed to process payment:', error);
          setSuccess(false);
        }
      } else if (status === 'cancel') {
        setSuccess(false);
        // Redirect back to subscription page after brief delay
        setTimeout(() => {
          navigate('/subscription?notice=payment-cancelled');
        }, 2000);
      }

      setProcessing(false);
    };

    processPayment();
  }, [status, reference, user, navigate, isAdmin]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center">
        <div className="max-w-md w-full text-center space-y-6">
          {isAdmin && !reference && (
            <Badge variant="outline" className="mb-4">
              <AlertCircle className="h-3 w-3 mr-1" />
              Admin Test Mode
            </Badge>
          )}
          {processing ? (
            <>
              <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
              <h1 className="text-2xl font-bold">Processing Payment...</h1>
              <p className="text-muted-foreground">
                Please wait while we confirm your payment.
              </p>
            </>
          ) : success ? (
            <>
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-2xl font-bold">Payment Successful!</h1>
              <p className="text-muted-foreground">
                Your subscription is now active. Redirecting to dashboard...
              </p>
            </>
          ) : (
            <>
              <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <h1 className="text-2xl font-bold">Payment {status === 'cancel' ? 'Cancelled' : 'Failed'}</h1>
              <p className="text-muted-foreground">
                {status === 'cancel' 
                  ? 'Your payment was cancelled. No charges were made.' 
                  : 'There was an issue processing your payment. Please try again.'}
              </p>
              <Button onClick={() => navigate('/subscription')}>
                Return to Subscription
              </Button>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentCallback;
