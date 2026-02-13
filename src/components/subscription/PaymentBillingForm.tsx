import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { SubscriptionPlan, BillingInfo } from "@/pages/Subscription";
import { PaymentMethodTabs } from "./PaymentMethodTabs";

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

export const PaymentBillingForm = ({ selectedPlan, onSubmit, onBack }: PaymentBillingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [billingData, setBillingData] = useState<BillingInfo | null>(null);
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

    setIsSubmitting(true);

    try {
      // Create subscription record
      const { data: subscription, error: subError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.title,
          amount: selectedPlan.price,
          interval: selectedPlan.interval,
          status: 'pending',
          billing_full_name: values.fullName,
          billing_company: values.company,
          billing_country: values.country,
          billing_city: values.city,
          billing_address_line1: values.addressLine1,
          billing_address_line2: values.addressLine2,
          billing_email: values.email,
          billing_phone: values.phone,
          billing_vat_id: values.vatId,
        })
        .select()
        .single();

      if (subError) throw subError;

      setBillingData(values);
      setSubscriptionId(subscription.id);
      setShowPayment(true);
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create subscription",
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

  // Show payment method tabs after billing is completed
  if (showPayment && subscriptionId && billingData) {
    return (
      <div className="max-w-6xl mx-auto">
        <Button
          onClick={() => setShowPayment(false)}
          variant="outline"
          className="mb-6 hover:bg-accent transition-all duration-200"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Billing
        </Button>

        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Choose Payment Method</h2>
            <p className="text-muted-foreground">Complete your payment for {selectedPlan.title}</p>
          </div>

          <PaymentMethodTabs
            selectedPlan={selectedPlan}
            subscriptionId={subscriptionId}
            customerEmail={billingData.email}
          />
        </div>
      </div>
    );
  }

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

                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Processing..." : "Continue to Payment"}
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
                <h3 className="font-semibold mb-2">{selectedPlan.title}</h3>
                <p className="text-sm text-muted-foreground">{selectedPlan.description}</p>
              </div>
              
              <div className="space-y-2 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(subtotal)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(tax)}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-lg pt-2 border-t">
                  <span>Total</span>
                  <span className="text-primary">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(total)}</span>
                </div>
                <p className="text-xs text-muted-foreground">{selectedPlan.period}</p>
              </div>

              <div className="pt-4 space-y-2">
                <h4 className="font-semibold text-sm">Includes:</h4>
                <ul className="space-y-1">
                  {selectedPlan.features.map((feature, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-start">
                      <span className="mr-2">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
