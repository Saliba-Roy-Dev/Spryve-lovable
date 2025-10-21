import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { SubscriptionPlan } from "@/pages/Subscription";

interface ConfirmationProps {
  selectedPlan: SubscriptionPlan;
  subscriptionId: string | null;
}

export const Confirmation = ({ selectedPlan, subscriptionId }: ConfirmationProps) => {
  const navigate = useNavigate();
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>('pending');

  useEffect(() => {
    const fetchStatus = async () => {
      if (!subscriptionId) return;
      
      const { data } = await supabase
        .from('subscriptions')
        .select('status')
        .eq('id', subscriptionId)
        .single();
      
      if (data) setSubscriptionStatus(data.status);
    };

    fetchStatus();
  }, [subscriptionId]);

  const isPending = subscriptionStatus === 'pending';

  return (
    <div className="max-w-2xl mx-auto">
      <Card className={`rounded-2xl border-2 ${isPending ? 'border-yellow-500/20' : 'border-green-500/20'}`}>
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className={`rounded-full ${isPending ? 'bg-yellow-500/10' : 'bg-green-500/10'} p-3`}>
              {isPending ? (
                <Clock className="h-16 w-16 text-yellow-500" />
              ) : (
                <CheckCircle2 className="h-16 w-16 text-green-500" />
              )}
            </div>
          </div>
          <CardTitle className="text-3xl">
            {isPending ? "We're Reviewing Your Payment" : "Subscription Activated!"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-6">
              {isPending 
                ? "Thank you for submitting your payment. We'll review it within 24-48 hours and send you an email once approved."
                : `Welcome to your ${selectedPlan.title} plan. Your subscription is now active and ready to use.`}
            </p>
          </div>

          <div className="bg-muted/50 rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-lg">Subscription Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-medium">{selectedPlan.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-medium">${selectedPlan.price}{selectedPlan.period}</span>
              </div>
              {subscriptionId && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Subscription ID</span>
                  <span className="font-mono text-sm">***{subscriptionId.slice(-8)}</span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Status</span>
                <span className={`inline-flex items-center gap-1 font-medium ${isPending ? 'text-yellow-600' : 'text-green-600'}`}>
                  {isPending ? <Clock className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  {isPending ? 'Pending Review' : 'Active'}
                </span>
              </div>
            </div>
          </div>

          {!isPending && (
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
              <h4 className="font-semibold mb-2">What's Next?</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Access your dashboard to explore all premium features</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Check your email for subscription confirmation and receipt</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">•</span>
                  <span>Manage your subscription anytime from your account settings</span>
                </li>
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-6 rounded-xl font-semibold
                       bg-primary hover:bg-primary/90 text-primary-foreground
                       transition-all duration-200 ease-out hover:scale-[1.02]"
            >
              Go to Dashboard
            </Button>
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="flex-1 px-6 py-6 rounded-xl font-semibold
                       transition-all duration-200 ease-out hover:scale-[1.02]"
            >
              Back to Home
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground pt-4">
            Need help? <a href="/contact" className="text-primary hover:underline">Contact our support team</a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};