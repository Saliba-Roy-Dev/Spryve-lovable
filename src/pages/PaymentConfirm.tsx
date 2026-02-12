import { useEffect, useState, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, FileText, Home } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SUCCESS_STATUSES = ["completed", "paid", "succeeded"];
const FAILURE_STATUSES = ["failed", "cancelled", "rejected"];
const POLL_INTERVAL = 3000;
const MAX_POLLS = 15; // ~45 seconds total

const PaymentConfirm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("Verifying your payment...");

  const paymentId = searchParams.get('paymentId');

  useEffect(() => {
    document.title = "Confirming Payment - Spryve";
  }, []);

  const pollPaymentStatus = useCallback(async () => {
    if (!paymentId) {
      setProcessing(false);
      setSuccess(false);
      setMessage("Invalid payment reference");
      return;
    }

    console.log('Polling payment status for:', paymentId);
    
    for (let attempt = 1; attempt <= MAX_POLLS; attempt++) {
      try {
        const { data, error } = await supabase
          .from('payments')
          .select('status')
          .eq('id', paymentId)
          .maybeSingle();

        if (error) {
          console.error('Error checking payment:', error);
        }

        if (data) {
          const status = data.status.toLowerCase();
          
          if (SUCCESS_STATUSES.includes(status)) {
            setSuccess(true);
            setMessage("Payment successful! Your subscription is now active.");
            toast.success("Welcome to Spryve Premium!");
            setProcessing(false);
            return;
          }
          
          if (FAILURE_STATUSES.includes(status)) {
            setSuccess(false);
            setMessage(`Payment ${status}. Please try again or contact support.`);
            toast.error("Payment not completed");
            setProcessing(false);
            return;
          }
        }

        // Still pending — update message and wait
        setMessage(`Verifying your payment... (${attempt}/${MAX_POLLS})`);
        await new Promise(r => setTimeout(r, POLL_INTERVAL));
      } catch (err) {
        console.error('Poll error:', err);
      }
    }

    // Exhausted retries
    setSuccess(false);
    setMessage("Payment verification timed out. Your payment may still be processing — please check your dashboard or contact support.");
    setProcessing(false);
  }, [paymentId]);

  useEffect(() => {
    pollPaymentStatus();
  }, [pollPaymentStatus]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-16 flex items-center justify-center" style={{ paddingTop: 'calc(5rem + 4rem)' }}>
        <div className="max-w-lg w-full">
          {processing ? (
            <div className="text-center space-y-6 bg-card p-8 rounded-2xl border border-border">
              <div className="flex justify-center">
                <Loader2 className="h-16 w-16 animate-spin text-primary" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">
                  Processing Payment
                </h1>
                <p className="text-muted-foreground">
                  {message}
                </p>
              </div>
            </div>
          ) : success ? (
            <div className="text-center space-y-6 bg-card p-8 rounded-2xl border border-border">
              <div className="flex justify-center">
                <div className="bg-green-100 dark:bg-green-900/20 p-4 rounded-full">
                  <CheckCircle2 className="h-16 w-16 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">
                  Payment Successful!
                </h1>
                <p className="text-muted-foreground">
                  {message}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Button 
                  onClick={() => navigate('/dashboard')}
                  size="lg"
                  className="min-w-[140px]"
                >
                  <Home className="h-5 w-5 mr-2" />
                  Go to Dashboard
                </Button>
                {paymentId && (
                  <Button 
                    onClick={() => navigate(`/receipt/${paymentId}`)}
                    variant="outline"
                    size="lg"
                    className="min-w-[140px]"
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    View Receipt
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center space-y-6 bg-card p-8 rounded-2xl border border-border">
              <div className="flex justify-center">
                <div className="bg-red-100 dark:bg-red-900/20 p-4 rounded-full">
                  <XCircle className="h-16 w-16 text-red-600 dark:text-red-400" />
                </div>
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-foreground">
                  Payment Not Completed
                </h1>
                <p className="text-muted-foreground">
                  {message}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Button 
                  onClick={() => navigate('/subscription')}
                  size="lg"
                  className="min-w-[140px]"
                >
                  Try Again
                </Button>
                <Button 
                  onClick={() => navigate('/contact')}
                  variant="outline"
                  size="lg"
                  className="min-w-[140px]"
                >
                  Contact Support
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentConfirm;
