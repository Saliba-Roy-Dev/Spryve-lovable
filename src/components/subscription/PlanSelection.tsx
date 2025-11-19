import { Check, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SubscriptionPlan } from "@/pages/Subscription";
import { usePlans } from "@/hooks/usePlans";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { format } from "date-fns";

interface PlanSelectionProps {
  onPlanSelect: (plan: SubscriptionPlan) => void;
  currentPlanId?: string | null;
  cancelAtPeriodEnd?: boolean;
  nextBillingAt?: string | null;
  onManagePlan?: () => void;
}

// Feature mapping for each plan type
const planFeatures: Record<string, string[]> = {
  monthly: [
    "Access to all programs",
    "Access to all resources",
    "Access to all podcasts and links"
  ],
  quarterly: [
    "Access to all programs",
    "Access to all resources",
    "Access to all podcasts and links"
  ],
  yearly: [
    "Access to all programs",
    "Access to all resources",
    "Access to all podcasts and links"
  ]
};

export const PlanSelection = ({ 
  onPlanSelect, 
  currentPlanId, 
  cancelAtPeriodEnd, 
  nextBillingAt,
  onManagePlan 
}: PlanSelectionProps) => {
  const { plans, loading, error } = usePlans();
  const { requireAuth } = useRequireAuth();

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    const isAuth = requireAuth({ next: `/subscription?plan=${plan.id}` });
    if (!isAuth) return;
    onPlanSelect(plan);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-16">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">Loading plans...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-16">
          <p className="text-destructive">Failed to load plans: {error}</p>
        </div>
      </div>
    );
  }

  const subscriptionPlans: SubscriptionPlan[] = plans.map((plan) => {
    // Override descriptions to show 50% discount for all plans
    let description = plan.description || '';
    if (plan.slug === 'monthly') {
      description = 'Full access - billed monthly (50% launch discount)';
    } else if (plan.slug === 'quarterly') {
      description = 'Full access - billed quarterly (50% launch discount)';
    } else if (plan.slug === 'yearly') {
      description = 'Full access - billed yearly (50% launch discount)';
    }

    return {
      id: plan.id,
      slug: plan.slug,
      title: plan.name,
      price: plan.amount_minor / 100, // Convert to major units
      period: plan.slug === 'monthly' ? '/month' : plan.slug === 'quarterly' ? '/3 months' : '/year',
      interval: plan.slug === 'monthly' ? 'month' : plan.slug === 'quarterly' ? 'quarter' : 'year',
      description,
      features: planFeatures[plan.slug] || [],
      amount_minor: plan.amount_minor,
      currency: plan.currency,
    };
  });
  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12 pb-2">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-[1.15] sm:leading-[1.1] lg:leading-[1.08] tracking-tight pb-2">
          Choose Your Plan
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Accelerate your startup journey with premium mentorship and exclusive networking opportunities.
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {subscriptionPlans.map((plan) => {
          const isPopular = plan.slug === 'quarterly';
          const isCurrent = currentPlanId === plan.id;
          
          return (
            <Card 
              key={plan.id}
              className={`
                relative flex flex-col rounded-2xl border-2
                transition-all duration-200 ease-out
                hover:shadow-lg hover:scale-[1.02]
                ${isCurrent ? 'border-primary shadow-xl ring-2 ring-primary/20' : 
                  isPopular ? 'border-primary shadow-md' : 'border-border'}
              `}
            >
              {/* Current Plan or Popular Badge */}
              {isCurrent ? (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1.5 text-sm font-bold uppercase tracking-wider shadow-md">
                    <Check className="w-3 h-3 mr-1 inline" />
                    Current Plan
                  </Badge>
                </div>
              ) : isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
              )}
              
              {/* Discount Badge */}
              <div className="absolute top-3 right-3">
                <div className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm animate-pulse">
                  50% OFF
                </div>
              </div>
              
              <CardHeader className="text-center pb-6 pt-8">
                <CardTitle className="text-2xl font-bold mb-2">{plan.title}</CardTitle>
                <div className="mt-4">
                  <div className="text-lg text-muted-foreground line-through mb-1">
                    ${(plan.price * 2).toFixed(0)}
                  </div>
                  <div>
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground ml-1">{plan.period}</span>
                  </div>
                  <div className="mt-2 text-sm font-medium text-green-600 dark:text-green-400">
                    Save ${plan.price.toFixed(1)}
                  </div>
                </div>
                <CardDescription className="mt-4 min-h-[3rem] text-base">
                  <div className="flex flex-col gap-2">
                    <span>{plan.description}</span>
                    {isCurrent && cancelAtPeriodEnd && nextBillingAt && (
                      <span className="text-sm text-amber-500 font-medium">
                        Cancels on {format(new Date(nextBillingAt), 'MMM dd, yyyy')}
                      </span>
                    )}
                  </div>
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow space-y-3 pb-6">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </div>
                ))}
              </CardContent>

              <CardFooter className="pt-6 pb-8">
                {isCurrent ? (
                  <Button 
                    onClick={onManagePlan}
                    className="w-full px-6 py-6 rounded-xl font-semibold text-base transition-all duration-200 ease-out hover:scale-[1.02]"
                    variant="secondary"
                    aria-label="Manage your current subscription plan"
                  >
                    Manage Plan
                  </Button>
                ) : (
                  <Button 
                    onClick={() => handlePlanSelect(plan)}
                    className={`
                      w-full px-6 py-6 rounded-xl font-semibold text-base
                      transition-all duration-200 ease-out hover:scale-[1.02]
                      ${isPopular 
                        ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                        : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                      }
                    `}
                    aria-label={`Choose ${plan.title} subscription plan`}
                  >
                    Choose {plan.title}
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="text-center mt-12 max-w-2xl mx-auto">
        <p className="text-sm text-muted-foreground">
          Need help choosing? <a href="/contact" className="text-primary hover:underline">Contact our team</a> for personalized recommendations.
        </p>
      </div>
    </div>
  );
};