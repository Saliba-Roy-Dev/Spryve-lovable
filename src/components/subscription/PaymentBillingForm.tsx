import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, CreditCard, Banknote, Gift, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { SubscriptionPlan, BillingInfo } from "@/pages/Subscription";

interface PaymentBillingFormProps {
  selectedPlan: SubscriptionPlan;
  onSubmit: (billing: BillingInfo, subscriptionId: string) => void;
  onBack: () => void;
}

const billingSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name too long"),
  company: z.string().trim().max(100, "Company name too long").optional(),
  country: z.string().trim().min(2, "Country is required").max(100, "Country name too long"),
  city: z.string().trim().min(2, "City is required").max(100, "City name too long"),
  addressLine1: z.string().trim().min(5, "Address is required").max(200, "Address too long"),
  addressLine2: z.string().trim().max(200, "Address too long").optional(),
  email: z.string().trim().email("Invalid email address").max(255, "Email too long"),
  phone: z.string().trim().min(10, "Phone must be at least 10 digits").max(20, "Phone number too long"),
  vatId: z.string().trim().max(50, "VAT ID too long").optional(),
});

type PaymentMethod = 'card' | 'omt' | 'wish';

export const PaymentBillingForm = ({ selectedPlan, onSubmit, onBack }: PaymentBillingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const form = useForm<BillingInfo>({
    resolver: zodResolver(billingSchema),
    defaultValues: {
      fullName: "",
      company: "",
      country: "",
      city: "",
      addressLine1: "",
      addressLine2: "",
      email: user?.email || "",
      phone: "",
      vatId: "",
    },
  });

  const handleSubmit = async (values: BillingInfo) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to continue with your subscription.",
        variant: "destructive",
      });
      return;
    }

    // Validate payment method specific requirements
    if ((paymentMethod === 'omt' || paymentMethod === 'wish') && !receiptFile) {
      toast({
        title: "Receipt required",
        description: "Please upload proof of payment",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let evidenceUrl = null;
      const referenceCode = `IG-${user.id.slice(0, 8)}-${Date.now()}`;

      // Upload receipt for OMT/Wish
      if ((paymentMethod === 'omt' || paymentMethod === 'wish') && receiptFile) {
        const fileExt = receiptFile.name.split('.').pop();
        const filePath = `${user.id}/${referenceCode}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('payment-receipts')
          .upload(filePath, receiptFile);

        if (uploadError) throw uploadError;
        evidenceUrl = filePath;
      }

      // Create subscription record
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.title,
          amount: selectedPlan.price,
          interval: selectedPlan.interval,
          status: paymentMethod === 'card' ? 'active' : 'pending',
          payment_method: paymentMethod,
          payment_reference: referenceCode,
          evidence_url: evidenceUrl,
          billing_full_name: values.fullName,
          billing_company: values.company,
          billing_country: values.country,
          billing_city: values.city,
          billing_address_line1: values.addressLine1,
          billing_address_line2: values.addressLine2,
          billing_email: values.email,
          billing_phone: values.phone,
          billing_vat_id: values.vatId,
          next_billing_at: paymentMethod === 'card' 
            ? new Date(Date.now() + (selectedPlan.interval === 'month' ? 30 : selectedPlan.interval === 'quarter' ? 90 : 365) * 24 * 60 * 60 * 1000).toISOString()
            : null
        })
        .select()
        .single();

      if (subError) throw subError;

      // Create payment event for OMT/Wish
      if (paymentMethod === 'omt' || paymentMethod === 'wish') {
        const { error: eventError } = await supabase
          .from('payment_events' as any)
          .insert({
            subscription_id: subscription.id,
            user_id: user.id,
            method: paymentMethod,
            status: 'pending_review',
            evidence_url: evidenceUrl,
            payer_name: values.fullName,
            payer_phone: values.phone,
          });

        if (eventError) throw eventError;
      }

      toast({
        title: paymentMethod === 'card' ? "Payment successful!" : "Payment submitted",
        description: paymentMethod === 'card' 
          ? "Your subscription is now active" 
          : "We'll review your payment within 24-48 hours",
      });

      onSubmit(values, subscription.id);
    } catch (error: any) {
      console.error('Error processing payment:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to process payment",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const taxRate = 0;
  const subtotal = selectedPlan.price;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return (
    <div className="max-w-6xl mx-auto">
      <Button
        onClick={onBack}
        variant="outline"
        className="mb-6 hover:bg-accent transition-all duration-200"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Plans
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Billing Form */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Billing Information</CardTitle>
              <CardDescription>
                Please provide your billing details to complete your subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="company"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Company (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Company Inc." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country *</FormLabel>
                          <FormControl>
                            <Input placeholder="United States" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
                          <FormControl>
                            <Input placeholder="New York" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="addressLine1"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Address Line 1 *</FormLabel>
                          <FormControl>
                            <Input placeholder="123 Main Street" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="addressLine2"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>Address Line 2 (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Apt 4B" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 123-4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="vatId"
                      render={({ field }) => (
                        <FormItem className="sm:col-span-2">
                          <FormLabel>VAT/Tax ID (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="EU123456789" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Payment Method Selection */}
                  <div className="space-y-4 pt-4 border-t">
                    <h3 className="text-lg font-semibold">Select Payment Method</h3>
                    
                    <div className="grid gap-4 md:grid-cols-3">
                      {[
                        { id: 'card', name: 'Card (Visa / Mastercard)', icon: CreditCard },
                        { id: 'omt', name: 'OMT Transfer', icon: Banknote },
                        { id: 'wish', name: 'Wish Transfer', icon: Gift },
                      ].map((method) => {
                        const Icon = method.icon;
                        return (
                          <div
                            key={method.id}
                            onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                            className={`cursor-pointer flex flex-col items-center justify-center gap-2 rounded-2xl border p-5 transition-all duration-200 ease-out ${
                              paymentMethod === method.id
                                ? 'border-primary bg-primary/10 scale-[1.02]'
                                : 'border-border bg-card/50 hover:scale-[1.02]'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                            <span className="font-medium text-center text-sm">{method.name}</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Card Payment Form */}
                    {paymentMethod === 'card' && (
                      <Card className="p-6 bg-card/50 border-border">
                        <p className="text-sm text-muted-foreground mb-4">
                          Enter your card details below to complete your subscription securely.
                        </p>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Card Number</label>
                            <Input
                              placeholder="1234 5678 9012 3456"
                              className="bg-background/50 mt-1"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="text-sm font-medium">Expiry Date</label>
                              <Input
                                placeholder="MM/YY"
                                className="bg-background/50 mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">CVC</label>
                              <Input
                                placeholder="123"
                                className="bg-background/50 mt-1"
                              />
                            </div>
                          </div>
                        </div>
                      </Card>
                    )}

                    {/* OMT Transfer */}
                    {paymentMethod === 'omt' && (
                      <Card className="p-6 bg-card/50 border-border">
                        <div className="space-y-4">
                          <div className="rounded-xl border border-dashed border-border p-4 bg-background/50">
                            <p className="text-sm font-semibold mb-2">Payment Instructions:</p>
                            <p className="text-sm text-muted-foreground">Pay via OMT to: <strong className="text-foreground">Ignitia S.A.R.L.</strong></p>
                            <p className="text-sm text-muted-foreground">Reference: <strong className="text-foreground">IG-{user?.id.slice(0, 8)}-{Date.now()}</strong></p>
                            <p className="text-sm text-muted-foreground">Amount: <strong className="text-foreground">${total.toFixed(2)} USD</strong></p>
                            <p className="text-xs text-muted-foreground mt-2">Provide this reference at the teller.</p>
                          </div>

                          <div>
                            <label className="text-sm font-medium">Upload Proof of Payment *</label>
                            <div className="mt-2 rounded-xl border border-dashed border-border p-6 text-center bg-background/50 cursor-pointer hover:bg-background/80 transition-colors">
                              <Input
                                id="receipt"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                className="hidden"
                              />
                              <label htmlFor="receipt" className="cursor-pointer flex flex-col items-center gap-2">
                                <Upload className="w-8 h-8 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {receiptFile ? receiptFile.name : 'Click to upload JPG, PNG, or PDF'}
                                </span>
                              </label>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              Upload a clear photo or PDF of your transfer receipt. We'll verify within 24–48 hours.
                            </p>
                          </div>
                        </div>
                      </Card>
                    )}

                    {/* Wish Transfer */}
                    {paymentMethod === 'wish' && (
                      <Card className="p-6 bg-card/50 border-border">
                        <div className="space-y-4">
                          <div className="rounded-xl border border-dashed border-border p-4 bg-background/50">
                            <p className="text-sm font-semibold mb-2">Payment Instructions:</p>
                            <p className="text-sm text-muted-foreground">Pay via Wish Transfer to: <strong className="text-foreground">Ignitia S.A.R.L.</strong></p>
                            <p className="text-sm text-muted-foreground">Reference: <strong className="text-foreground">IG-{user?.id.slice(0, 8)}-{Date.now()}</strong></p>
                            <p className="text-sm text-muted-foreground">Amount: <strong className="text-foreground">${total.toFixed(2)} USD</strong></p>
                            <p className="text-xs text-muted-foreground mt-2">Provide this reference with your transfer.</p>
                          </div>

                          <div>
                            <label className="text-sm font-medium">Upload Proof of Payment *</label>
                            <div className="mt-2 rounded-xl border border-dashed border-border p-6 text-center bg-background/50 cursor-pointer hover:bg-background/80 transition-colors">
                              <Input
                                id="receipt-wish"
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                                className="hidden"
                              />
                              <label htmlFor="receipt-wish" className="cursor-pointer flex flex-col items-center gap-2">
                                <Upload className="w-8 h-8 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {receiptFile ? receiptFile.name : 'Click to upload JPG, PNG, or PDF'}
                                </span>
                              </label>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              Upload a clear photo or PDF of your transfer receipt. We'll verify within 24–48 hours.
                            </p>
                          </div>
                        </div>
                      </Card>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-6 px-6 py-6 rounded-xl font-semibold text-base
                             bg-primary hover:bg-primary/90 text-primary-foreground
                             transition-all duration-200 ease-out hover:scale-[1.02]"
                  >
                    {isSubmitting 
                      ? "Processing..." 
                      : paymentMethod === 'card' 
                        ? "Pay Now" 
                        : "Submit Proof of Payment"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="rounded-2xl sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-semibold text-lg mb-1">{selectedPlan.title} Plan</p>
                <p className="text-sm text-muted-foreground">{selectedPlan.description}</p>
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax</span>
                    <span className="font-medium">${tax.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground pt-2">
                  Billed {selectedPlan.period}
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-4 mt-4">
                <p className="text-xs text-muted-foreground">
                  {paymentMethod === 'card' 
                    ? 'Your payment will be processed securely. You can cancel anytime.'
                    : 'Upload your transfer receipt and we\'ll review it within 24-48 hours.'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};