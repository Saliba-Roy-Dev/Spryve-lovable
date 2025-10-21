import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft } from "lucide-react";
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

export const PaymentBillingForm = ({ selectedPlan, onSubmit, onBack }: PaymentBillingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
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

    setIsSubmitting(true);

    try {
      // Create pending subscription record
      const { data: subscription, error } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          plan_id: selectedPlan.id,
          plan_name: selectedPlan.title,
          amount: selectedPlan.price,
          interval: selectedPlan.interval,
          status: 'pending',
          billing_full_name: values.fullName,
          billing_company: values.company || null,
          billing_country: values.country,
          billing_city: values.city,
          billing_address_line1: values.addressLine1,
          billing_address_line2: values.addressLine2 || null,
          billing_email: values.email,
          billing_phone: values.phone,
          billing_vat_id: values.vatId || null,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Billing information saved",
        description: "Proceeding to secure payment...",
      });

      onSubmit(values, subscription.id);
    } catch (error: any) {
      console.error('Error saving billing info:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save billing information. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const taxRate = 0; // Customize based on country/region
  const subtotal = selectedPlan.price;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return (
    <div className="max-w-6xl mx-auto">
      <Button
        onClick={onBack}
        variant="ghost"
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to plans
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
                    disabled={isSubmitting}
                    className="w-full mt-6 px-6 py-6 rounded-xl font-semibold text-base
                             bg-primary hover:bg-primary/90 text-primary-foreground
                             transition-all duration-200 ease-out hover:scale-[1.02]"
                  >
                    {isSubmitting ? "Processing..." : "Proceed to Payment"}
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
                  Your payment will be processed securely through Purpl. You can cancel anytime.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};