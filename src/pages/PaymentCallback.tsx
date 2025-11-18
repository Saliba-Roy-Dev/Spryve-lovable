import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, AlertCircle, FileText, Home } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { toast } from "sonner";

const PaymentCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin } = useIsAdmin();
  const [processing, setProcessing] = useState(true);
  const [success, setSuccess] = useState(false);
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null);

  const status = searchParams.get('status');
  const reference = searchParams.get('ref');
  const code = searchParams.get('code');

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

      if (!user) {
        setProcessing(false);
        return;
      }

      if (status === 'success' && reference) {
        try {
          console.log('Payment success, upgrading user to premium...');
          
          // Directly upgrade user since webhook may not be configured
          const { data: paymentData } = await supabase
            .from('payments')
            .select('metadata')
            .eq('provider_payment_id', reference)
            .eq('provider', 'purpl')
            .maybeSingle();

          const planKey = (paymentData?.metadata as any)?.plan_key || 'monthly';
          const premiumUntil = new Date();
          
          switch (planKey) {
            case 'yearly':
              premiumUntil.setFullYear(premiumUntil.getFullYear() + 1);
              break;
            case 'quarterly':
              premiumUntil.setMonth(premiumUntil.getMonth() + 3);
              break;
            default:
              premiumUntil.setMonth(premiumUntil.getMonth() + 1);
          }

          const { error } = await supabase
            .from('profiles')
            .update({
              is_premium: true,
              premium_until: premiumUntil.toISOString(),
            })
            .eq('id', user.id);

          if (error) {
            console.error('Failed to upgrade user:', error);
            toast.error('Payment successful but upgrade failed. Please contact support.');
          } else {
            console.log('User upgraded successfully');
            toast.success('Payment successful! Your subscription is now active.');
          }

          setSuccess(true);
        } catch (error) {
          console.error('Failed to process payment:', error);
          toast.error('Payment processed but upgrade failed');
          setSuccess(true);
        }
      } else if (status === 'cancel') {
        setSuccess(false);
      }

      setProcessing(false);
    };

    processPayment();
  }, [status, reference, user, isAdmin]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center" style={{ paddingTop: 'calc(5rem + 4rem)' }}>
        <div className="max-w-lg w-full">
          {isAdmin && !reference && (
            <Badge variant="outline" className="mb-4 mx-auto flex w-fit">
              <AlertCircle className="h-3 w-3 mr-1" />
              Admin Test Mode
            </Badge>
          )}
          
          {processing ? (
            <div className="bg-white/5 rounded-2xl ring-1 ring-white/10 p-8 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <h1 className="text-2xl font-bold text-white">Processing Payment...</h1>
              <p className="text-muted-foreground">
                Please wait while we confirm your payment.
              </p>
            </div>
          ) : success ? (
            <div className="bg-white/5 rounded-2xl ring-1 ring-white/10 p-8 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-green-500/10 flex items-center justify-center animate-in fade-in zoom-in duration-500">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white">Payment Successful!</h1>
                <p className="text-muted-foreground text-lg">
                  Your subscription is now active.
                </p>
              </div>
              
              {reference && code && (
                <div className="bg-white/5 rounded-lg p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Ref:</span>
                    <span className="font-mono text-white">{reference.slice(0, 8)}...</span>
                  </div>
                  {code && (
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-muted-foreground">Code:</span>
                      <span className="font-mono text-white">{code}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-3 pt-4">
                {receiptNumber && (
                  <Button
                    size="lg"
                    className="w-full gap-2"
                    onClick={() => navigate(`/receipt/${receiptNumber}`)}
                  >
                    <FileText className="h-5 w-5" />
                    View Receipt
                  </Button>
                )}
                <Button
                  size="lg"
                  variant={receiptNumber ? "outline" : "default"}
                  className="w-full gap-2"
                  onClick={() => navigate('/dashboard')}
                >
                  <Home className="h-5 w-5" />
                  Go to Dashboard
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-white/5 rounded-2xl ring-1 ring-white/10 p-8 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-white">
                  Payment {status === 'cancel' ? 'Cancelled' : 'Failed'}
                </h1>
                <p className="text-muted-foreground text-lg">
                  {status === 'cancel' 
                    ? 'Your payment was cancelled. No charges were made.' 
                    : 'There was an issue processing your payment. Please try again.'}
                </p>
              </div>
              <Button 
                size="lg" 
                className="w-full"
                onClick={() => navigate('/subscription')}
              >
                Return to Subscription
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentCallback;
