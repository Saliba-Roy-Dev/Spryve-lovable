import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PaymentConfirm = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("Verifying your payment...");

  const paymentId = searchParams.get('paymentId');

  useEffect(() => {
    document.title = "Confirming Payment - Ignitia";
  }, []);

  useEffect(() => {
    const confirmPayment = async () => {
      if (!paymentId) {
        setProcessing(false);
        setSuccess(false);
        setMessage("Invalid payment reference");
        return;
      }

      try {
        console.log('Confirming payment:', paymentId);

        // Call confirmation endpoint
        const SUPABASE_URL = "https://jkiwobwsygxsgsywwcuf.supabase.co";
        const response = await fetch(
          `${SUPABASE_URL}/functions/v1/purpl-confirm?paymentId=${paymentId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        const data = await response.json();
        console.log('Confirmation response:', data);

        if (data.success) {
          setSuccess(true);
          setMessage("Payment successful! Your subscription is now active.");
          toast.success("Welcome to Ignitia Premium!");
        } else {
          setSuccess(false);
          setMessage(data.message || "Payment verification failed. Please contact support if you were charged.");
          toast.error("Payment not completed");
        }
      } catch (error) {
        console.error('Failed to confirm payment:', error);
        setSuccess(false);
        setMessage("Failed to verify payment. Please contact support if you were charged.");
        toast.error("Verification failed");
      } finally {
        setProcessing(false);
      }
    };

    confirmPayment();
  }, [paymentId]);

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
                  onClick={() => navigate('/programs')}
                  size="lg"
                  className="min-w-[140px]"
                >
                  Browse Programs
                </Button>
                <Button 
                  onClick={() => navigate('/resources')}
                  variant="outline"
                  size="lg"
                  className="min-w-[140px]"
                >
                  View Resources
                </Button>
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
