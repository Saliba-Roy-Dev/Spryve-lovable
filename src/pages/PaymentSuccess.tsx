import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Home, FileText } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const paymentId = searchParams.get('paymentId');

  useEffect(() => {
    document.title = "Payment Successful - Ignitia";
  }, []);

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
            
            {paymentId && (
              <div className="bg-muted/30 rounded-lg p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Payment ID:</span>
                  <span className="font-mono">{paymentId.slice(0, 8)}...</span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-4">
              <Button
                size="lg"
                className="w-full gap-2"
                onClick={() => navigate('/dashboard')}
              >
                <Home className="h-5 w-5" />
                Go to Dashboard
              </Button>
              {paymentId && (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() => navigate(`/receipt/${paymentId}`)}
                >
                  <FileText className="h-5 w-5" />
                  View Receipt
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentSuccess;
