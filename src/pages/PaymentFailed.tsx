import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { XCircle, Home, RefreshCw } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const paymentId = searchParams.get('paymentId');
  const status = searchParams.get('status');
  const error = searchParams.get('error');

  useEffect(() => {
    document.title = "Payment Failed - Ignitia";
  }, []);

  const getErrorMessage = () => {
    if (error === 'profile_update') {
      return 'Payment was processed but we couldn\'t update your account. Please contact support.';
    }
    if (status) {
      return `Payment status: ${status}. Please try again or contact support if the issue persists.`;
    }
    return 'There was an issue processing your payment. Please try again.';
  };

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
              <h1 className="text-3xl font-bold">Payment Failed</h1>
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
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={() => navigate('/subscription')}
              >
                <RefreshCw className="h-5 w-5" />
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
