import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import type { SubscriptionPlan, BillingInfo } from "@/pages/Subscription";

interface PurplPaymentProps {
  selectedPlan: SubscriptionPlan;
  billingInfo: BillingInfo;
  subscriptionId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PurplPayment = ({ 
  selectedPlan, 
  billingInfo, 
  subscriptionId,
  onSuccess, 
  onCancel 
}: PurplPaymentProps) => {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Simulate Purpl payment initialization
    // In production, replace this with actual Purpl integration
    const initializePurplPayment = async () => {
      setIsRedirecting(true);
      
      try {
        // TODO: Replace with actual Purpl checkout initialization
        // const purplCheckoutUrl = await initPurplCheckout({
        //   subscriptionId,
        //   amount: selectedPlan.price,
        //   currency: 'USD',
        //   customerEmail: billingInfo.email,
        //   returnUrl: window.location.origin + '/subscription?status=success',
        //   cancelUrl: window.location.origin + '/subscription?status=cancel'
        // });
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // For demo purposes, show a message
        // In production, redirect to: window.location.href = purplCheckoutUrl;
        toast({
          title: "Payment Integration",
          description: "Purpl payment integration will be initialized here. For now, simulating success.",
        });
        
        // Simulate successful payment after 3 seconds
        setTimeout(() => {
          onSuccess();
        }, 3000);
        
      } catch (err: any) {
        console.error('Purpl payment error:', err);
        setError(err.message || "Failed to initialize payment. Please try again.");
        setIsRedirecting(false);
      }
    };

    initializePurplPayment();
  }, [subscriptionId, selectedPlan.price, billingInfo.email, onSuccess, toast]);

  return (
    <div className="max-w-2xl mx-auto">
      <Button
        onClick={onCancel}
        variant="ghost"
        className="mb-6"
        disabled={isRedirecting}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to billing
      </Button>

      <Card className="rounded-2xl">
        <CardHeader className="text-center">
          <CardTitle>Secure Payment</CardTitle>
          <CardDescription>
            You're being securely redirected to complete your payment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error ? (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="text-lg font-medium">Securely redirecting to payment...</p>
                <p className="text-sm text-muted-foreground text-center max-w-md">
                  Please wait while we prepare your secure payment session with Purpl. 
                  Do not close this window.
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-6 space-y-3">
                <h3 className="font-semibold">Payment Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-medium">{selectedPlan.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount</span>
                    <span className="font-medium">${selectedPlan.price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Billing Email</span>
                    <span className="font-medium">{billingInfo.email}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 pt-4">
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-muted-foreground">Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-muted-foreground">SSL Encrypted</span>
                </div>
              </div>
            </>
          )}

          {error && (
            <Button
              onClick={onCancel}
              variant="outline"
              className="w-full"
            >
              Return to billing
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};