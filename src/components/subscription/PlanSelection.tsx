import { Check, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SubscriptionPlan } from "@/pages/Subscription";
import { usePlans } from "@/hooks/usePlans";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatMinorCurrency } from "@/lib/formatters";

interface PlanSelectionProps {
  onPlanSelect: (plan: SubscriptionPlan) => void;
}

export const PlanSelection = ({ onPlanSelect }: PlanSelectionProps) => {
  const { t, lang } = useLanguage();
  const { plans, loading, error } = usePlans();
  const { requireAuth } = useRequireAuth();

  // Feature mapping for each plan type
  const planFeatures: Record<string, string[]> = {
    monthly: [
      t("subscription.planFeatures.allPrograms"),
      t("subscription.planFeatures.allResources"),
      t("subscription.planFeatures.allPodcasts")
    ],
    quarterly: [
      t("subscription.planFeatures.allPrograms"),
      t("subscription.planFeatures.allResources"),
      t("subscription.planFeatures.allPodcasts")
    ],
    yearly: [
      t("subscription.planFeatures.allPrograms"),
      t("subscription.planFeatures.allResources"),
      t("subscription.planFeatures.allPodcasts")
    ]
  };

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
          <p className="mt-4 text-muted-foreground">{t("subscription.loadingPlans")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="text-center py-16">
          <p className="text-destructive">{t("subscription.loadError")}: {error}</p>
        </div>
      </div>
    );
  }

  const subscriptionPlans: SubscriptionPlan[] = plans.map((plan) => {
    // Override descriptions to show 50% discount for all plans
    let description = plan.description || '';
    if (plan.slug === 'monthly') {
      description = t("subscription.planDescriptions.monthly");
    } else if (plan.slug === 'quarterly') {
      description = t("subscription.planDescriptions.quarterly");
    } else if (plan.slug === 'yearly') {
      description = t("subscription.planDescriptions.yearly");
    }

    return {
      id: plan.id,
      slug: plan.slug,
      title: plan.name,
      price: plan.amount_minor / 100, // Convert to major units
      period: plan.slug === 'monthly' ? t("subscription.perMonth") : plan.slug === 'quarterly' ? t("subscription.perQuarter") : t("subscription.perYear"),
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
          {t("subscription.choosePlan")}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("subscription.choosePlanDesc")}
        </p>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {subscriptionPlans.map((plan) => {
          const isPopular = plan.slug === 'quarterly';
          
          return (
            <Card 
              key={plan.id}
              className={`
                relative flex flex-col rounded-2xl border-2
                transition-all duration-200 ease-out
                hover:shadow-lg hover:scale-[1.02]
                ${isPopular ? 'border-primary shadow-md' : 'border-border'}
              `}
            >
              {/* Popular Badge */}
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-semibold">
                    {t("subscription.mostPopular")}
                  </div>
                </div>
              )}
              
              {/* Discount Badge */}
              <div className="absolute top-3 end-3">
                <div className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm animate-pulse">
                  {t("subscription.discount")}
                </div>
              </div>
              
              <CardHeader className="text-center pb-6 pt-8">
                <CardTitle className="text-2xl font-bold mb-2">{plan.title}</CardTitle>
                <div className="mt-4">
                  <div className="text-lg text-muted-foreground line-through mb-1">
                    {formatMinorCurrency(plan.amount_minor * 2, lang)}
                  </div>
                  <div>
                    <span className="text-4xl font-bold">{formatMinorCurrency(plan.amount_minor, lang)}</span>
                    <span className="text-muted-foreground ms-1">{plan.period}</span>
                  </div>
                  <div className="mt-2 text-sm font-medium text-green-600 dark:text-green-400">
                    {t("subscription.save")} {formatMinorCurrency(plan.amount_minor, lang)}
                  </div>
                </div>
                <CardDescription className="mt-4 min-h-[3rem] text-base">
                  {plan.description}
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
                
                {/* What You Get benefit highlight */}
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-sm font-medium text-primary/90 leading-relaxed">
                    {t("subscription.accessHighlight")}
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-6 pb-8">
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
                  aria-label={t("subscription.chooseAriaLabel", { plan: plan.title })}
                >
                  {t("subscription.choose")} {plan.title}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="text-center mt-12 max-w-2xl mx-auto">
        <p className="text-sm text-muted-foreground">
          {t("subscription.needHelp")} <a href="/contact" className="text-primary hover:underline">{t("subscription.contactTeam")}</a> {t("subscription.forRecommendations")}
        </p>
      </div>
    </div>
  );
};
