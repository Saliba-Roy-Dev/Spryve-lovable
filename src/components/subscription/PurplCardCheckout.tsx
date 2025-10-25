import { useState, useEffect } from "react";
import { X, Loader2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface PurplCardCheckoutProps {
  amount: number;
  currency: string;
  reference: string;
  customerEmail: string;
  planTitle: string;
}

export function PurplCardCheckout({ amount, currency, reference, customerEmail, planTitle }: PurplCardCheckoutProps) {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PURPL_CHECKOUT_SUCCESS') {
        window.location.href = `/payment-callback?status=success&ref=${reference}`;
      } else if (event.data?.type === 'PURPL_CHECKOUT_CANCEL') {
        handleCloseModal();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [reference]);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showModal]);

  const handleOpenCheckout = async () => {
    if (loading) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke('purpl-create-session', {
        body: {
          amount,
          currency,
          reference,
          customerEmail,
          userId: user?.id,
        },
      });

      if (error) throw error;

      if (data?.checkoutUrl) {
        setCheckoutUrl(data.checkoutUrl);
        setShowModal(true);
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error) {
      console.error('Failed to create checkout session:', error);
      toast({
        title: "Payment Error",
        description: "Failed to open secure checkout. Please try again.",
        variant: "destructive",
      });
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setCheckoutUrl(null);
    setLoading(false);
  };

  return (
    <>
      <div className="rounded-2xl bg-card ring-1 ring-white/10 p-8 space-y-6">
        <div className="space-y-2">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Pay with Card
          </h3>
          <p className="text-sm text-muted-foreground">
            Secure payment powered by our payment provider. Your card details are never stored on our servers.
          </p>
        </div>

        <div className="space-y-4 p-6 rounded-xl bg-muted/30 ring-1 ring-white/5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Plan</span>
            <span className="font-medium">{planTitle}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className="text-2xl font-bold">{currency} {amount.toFixed(2)}</span>
          </div>
        </div>

        <Button
          onClick={handleOpenCheckout}
          disabled={loading}
          size="lg"
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Opening Secure Checkout...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              Proceed to Secure Checkout
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Your payment is processed securely. We accept Visa and Mastercard.
        </p>
      </div>

      {/* Full-Screen Modal */}
      {showModal && checkoutUrl && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="relative w-full max-w-4xl mx-4 bg-card rounded-2xl ring-1 ring-white/10 shadow-2xl animate-in zoom-in-95 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Secure Card Payment
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 rounded-lg hover:bg-accent transition-colors"
                aria-label="Close checkout"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Iframe Content */}
            <div className="p-6">
              <iframe
                src={checkoutUrl}
                className="w-full h-[70vh] rounded-xl ring-1 ring-white/10"
                sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
                allow="payment *; clipboard-write; accelerometer; autoplay; camera; gyroscope"
                title="Secure Payment Checkout"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
