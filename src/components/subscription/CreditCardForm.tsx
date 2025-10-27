import { useState } from "react";
import { CreditCard, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CreditCardFormProps {
  subscriptionId: string;
  amount: number;
  currency: string;
  onSuccess: () => void;
}

export function CreditCardForm({ subscriptionId, amount, currency, onSuccess }: CreditCardFormProps) {
  const [processing, setProcessing] = useState(false);
  const [formData, setFormData] = useState({
    cardholderName: "",
    cardNumber: "",
    expMonth: "",
    expYear: "",
    cvv: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(" ");
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, "");
    if (value.length <= 16 && /^\d*$/.test(value)) {
      setFormData({ ...formData, cardNumber: formatCardNumber(value) });
      setErrors({ ...errors, cardNumber: "" });
    }
  };

  const handleExpMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 2 && /^\d*$/.test(value)) {
      const numValue = parseInt(value);
      if (value === "" || (numValue >= 1 && numValue <= 12)) {
        setFormData({ ...formData, expMonth: value });
        setErrors({ ...errors, expMonth: "" });
      }
    }
  };

  const handleExpYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 2 && /^\d*$/.test(value)) {
      setFormData({ ...formData, expYear: value });
      setErrors({ ...errors, expYear: "" });
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setFormData({ ...formData, cvv: value });
      setErrors({ ...errors, cvv: "" });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.cardholderName.trim()) {
      newErrors.cardholderName = "Cardholder name is required";
    }

    const cardNumber = formData.cardNumber.replace(/\s/g, "");
    if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 16) {
      newErrors.cardNumber = "Invalid card number";
    }

    if (!formData.expMonth || parseInt(formData.expMonth) < 1 || parseInt(formData.expMonth) > 12) {
      newErrors.expMonth = "Invalid month";
    }

    if (!formData.expYear || formData.expYear.length !== 2) {
      newErrors.expYear = "Invalid year";
    }

    if (!formData.cvv || formData.cvv.length < 3) {
      newErrors.cvv = "Invalid CVV";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please correct the errors in the form");
      return;
    }

    setProcessing(true);

    try {
      console.log('Submitting credit card payment...');

      // Get auth token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }
      
      // Call credit-card-payment via fetch with proper error handling
      const SUPABASE_URL = "https://jkiwobwsygxsgsywwcuf.supabase.co";
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/credit-card-payment`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cardholderName: formData.cardholderName,
            cardNumber: formData.cardNumber,
            expMonth: formData.expMonth,
            expYear: formData.expYear,
            cvv: formData.cvv,
            amount,
            currency,
            subscriptionId,
          }),
        }
      );

      const text = await response.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response:', text);
      }

      console.log('Edge function response:', { status: response.status, data });

      if (!response.ok) {
        console.error('Payment processing error:', response.status, data);
        const errorMessage = data?.error || data?.message || `Payment ${response.status}: ${text}`;
        toast.error(errorMessage);
        return;
      }

      // Check response data
      if (data?.success) {
        console.log('Payment successful');
        // Don't show optimistic toast - Confirmation page will show it when receipt is verified
        onSuccess();
      } else {
        console.error('Payment failed:', data);
        const errorMessage = data?.message || "Payment was declined. Please check your card details and try again.";
        toast.error(errorMessage);
      }
    } catch (error: any) {
      console.error("Unexpected payment error:", error);
      const errorMessage = error?.message || "An unexpected error occurred. Please try again.";
      toast.error(errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/40 bg-card/60 backdrop-blur p-6 space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-border/40">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <CreditCard className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">Credit Card Payment</h3>
          <p className="text-sm text-muted-foreground">Secure and instant activation</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="cardholderName">Cardholder Name</Label>
          <Input
            id="cardholderName"
            placeholder="John Doe"
            value={formData.cardholderName}
            onChange={(e) => {
              setFormData({ ...formData, cardholderName: e.target.value });
              setErrors({ ...errors, cardholderName: "" });
            }}
            className={errors.cardholderName ? "border-destructive" : ""}
            disabled={processing}
          />
          {errors.cardholderName && (
            <p className="text-xs text-destructive">{errors.cardholderName}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="cardNumber">Card Number</Label>
          <Input
            id="cardNumber"
            placeholder="1234 5678 9012 3456"
            value={formData.cardNumber}
            onChange={handleCardNumberChange}
            className={errors.cardNumber ? "border-destructive" : ""}
            disabled={processing}
          />
          {errors.cardNumber && (
            <p className="text-xs text-destructive">{errors.cardNumber}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="expMonth">Month</Label>
            <Input
              id="expMonth"
              placeholder="MM"
              value={formData.expMonth}
              onChange={handleExpMonthChange}
              className={errors.expMonth ? "border-destructive" : ""}
              disabled={processing}
            />
            {errors.expMonth && (
              <p className="text-xs text-destructive">{errors.expMonth}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="expYear">Year</Label>
            <Input
              id="expYear"
              placeholder="YY"
              value={formData.expYear}
              onChange={handleExpYearChange}
              className={errors.expYear ? "border-destructive" : ""}
              disabled={processing}
            />
            {errors.expYear && (
              <p className="text-xs text-destructive">{errors.expYear}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cvv">CVV</Label>
            <Input
              id="cvv"
              placeholder="123"
              type="password"
              value={formData.cvv}
              onChange={handleCvvChange}
              className={errors.cvv ? "border-destructive" : ""}
              disabled={processing}
            />
            {errors.cvv && (
              <p className="text-xs text-destructive">{errors.cvv}</p>
            )}
          </div>
        </div>

        <div className="rounded-lg bg-muted/50 p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Amount</span>
            <span className="font-semibold">{currency} {amount.toFixed(2)}</span>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-primary hover:shadow-glow"
          disabled={processing}
        >
          {processing ? (
            <>
              <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
              Processing Payment...
            </>
          ) : (
            <>
              <Lock className="h-4 w-4 mr-2" />
              Pay {currency} {amount.toFixed(2)}
            </>
          )}
        </Button>

        <p className="text-xs text-center text-muted-foreground">
          Your payment is secure and encrypted. Card details are not stored.
        </p>
      </form>
    </div>
  );
}
