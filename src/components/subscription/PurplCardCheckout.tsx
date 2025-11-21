import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CreditCard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useRequireAuth } from "@/hooks/useRequireAuth";

interface PurplCardCheckoutProps {
  planKey: "monthly" | "quarterly" | "yearly";
  amount: number;
  currency: string;
  planTitle: string;
}

export function PurplCardCheckout({
  planKey,
  amount,
  currency,
  planTitle,
}: PurplCardCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { requireAuth } = useRequireAuth();

  const handlePayment = async () => {
    const isAuth = requireAuth({ next: `/subscription?plan=${planKey}` });
    if (!isAuth) return;

    try {
      setLoading(true);

      console.log('Initiating payment for plan:', planKey);

      // Get auth session
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      // Fetch plan ID from plans table using planKey
      const { data: plan, error: planError } = await supabase
        .from('plans')
        .select('id')
        .eq('slug', planKey)
        .eq('is_active', true)
        .single();

      if (planError || !plan?.id) {
        console.error('Failed to fetch plan:', planError);
        throw new Error(`Plan not found for slug: ${planKey}`);
      }

      console.log('Found plan ID:', plan.id);

      // Call create-order Edge Function with planId
      const SUPABASE_URL = "https://jkiwobwsygxsgsywwcuf.supabase.co";
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/purpl-create-order`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            planId: plan.id,
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.error('Create order error:', response.status, data);
        throw new Error(data?.error || `Create-order failed: ${response.status}`);
      }

      if (!data?.checkoutUrl) {
        console.error('Invalid response:', data);
        throw new Error(data?.error || 'Failed to get checkout URL');
      }

      console.log('Redirecting to checkout:', data.checkoutUrl);

      // Redirect to Purpl checkout
      window.location.href = data.checkoutUrl;

    } catch (error) {
      console.error('Payment error:', error);
      setLoading(false);
      
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: error instanceof Error ? error.message : "Failed to initiate payment",
      });
    }
  };

  return (
    <Card className="rounded-2xl bg-card border-border">
      <CardContent className="pt-6 space-y-6">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Pay with Card
          </h3>
          <p className="text-sm text-muted-foreground">
            Secure payment powered by Purpl. You'll be redirected to complete your purchase.
          </p>
        </div>

        <div className="space-y-4 p-6 rounded-xl bg-muted/30">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Plan</span>
            <span className="font-medium">{planTitle}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className="text-2xl font-bold">
              {currency === 'USD' ? '$' : currency} {(amount / 100).toFixed(2)}
            </span>
          </div>
        </div>

        <Button
          onClick={handlePayment}
          disabled={loading}
          className="w-full"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Creating order...
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-5 w-5" />
              Proceed to Secure Checkout
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          You will be redirected to our secure payment provider to complete your purchase
        </p>
      </CardContent>
    </Card>
  );
}
