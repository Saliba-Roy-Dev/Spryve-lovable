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

const SUPABASE_URL = "https://jkiwobwsygxsgsywwcuf.supabase.co";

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

      // 1. Get session + user info
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Not authenticated – please log in again");
      }

      const user = session.user;

      // 2. Call create-order with new contract
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/purpl-create-order`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            plan_key: planKey,
            customer: {
              name: user.user_metadata?.full_name || user.email || "Customer",
              email: user.email,
              phone_number: user.user_metadata?.phone || undefined,
            },
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const detail = data?.message || data?.body || data?.error || `Status ${response.status}`;
        throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
      }

      const orderId = data?.orderId;
      if (!orderId) {
        throw new Error("No orderId returned from payment provider");
      }

      // 3. Build direct card checkout URL with dynamic orderId
      const base = "https://checkout.purplme.com/pay_card";
      const returnUrl0 = `https://spryve.net/subscription/?orderId=${orderId}`;
      const returnUrl1 = "https://spryve.net/subscription/confirmation";

      const checkoutUrl =
        `${base}?orderId=${orderId}` +
        `&returnUrl[0]=${encodeURIComponent(returnUrl0)}` +
        `&returnUrl[1]=${encodeURIComponent(returnUrl1)}` +
        `&showSuccessPage=true` +
        `&method=card`;

      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error("[payment] error:", error);
      setLoading(false);

      const message = error instanceof Error ? error.message : String(error);
      toast({
        variant: "destructive",
        title: "Payment Error",
        description: message || "Something went wrong. Please try again or contact support.",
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
              {new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD", minimumFractionDigits: 2 }).format(amount / 100)}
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
