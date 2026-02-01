import { useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Check, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SubscriptionPlan } from "@/pages/Subscription";
import { usePlans } from "@/hooks/usePlans";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface PlanCarouselProps {
  onPlanSelect: (plan: SubscriptionPlan) => void;
}

interface DisplayPlan extends SubscriptionPlan {
  isFreemium?: boolean;
}

export const PlanCarousel = ({ onPlanSelect }: PlanCarouselProps) => {
  const { t } = useLanguage();
  const { plans, loading, error } = usePlans();
  const { requireAuth } = useRequireAuth();
  const navigate = useNavigate();
  
  // Default to yearly (index 3: freemium=0, monthly=1, quarterly=2, yearly=3)
  const [currentIndex, setCurrentIndex] = useState(3);

  // Feature mapping for each plan type
  const planFeatures: Record<string, string[]> = {
    freemium: [
      t("subscription.freemiumFeatures.limitedPrograms"),
      t("subscription.freemiumFeatures.limitedResources"),
      t("subscription.freemiumFeatures.basicFilters"),
      t("subscription.freemiumFeatures.newsletterAccess")
    ],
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

  // Build display plans array with Freemium first
  const freemiumPlan: DisplayPlan = {
    id: 'freemium',
    slug: 'freemium',
    title: t("subscription.freemiumPlan.title"),
    price: 0,
    period: '',
    interval: 'free',
    description: t("subscription.freemiumPlan.description"),
    features: planFeatures.freemium,
    amount_minor: 0,
    currency: 'USD',
    isFreemium: true
  };

  const subscriptionPlans: DisplayPlan[] = plans.map((plan) => {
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
      price: plan.amount_minor / 100,
      period: plan.slug === 'monthly' ? t("subscription.perMonth") : plan.slug === 'quarterly' ? t("subscription.perQuarter") : t("subscription.perYear"),
      interval: plan.slug === 'monthly' ? 'month' : plan.slug === 'quarterly' ? 'quarter' : 'year',
      description,
      features: planFeatures[plan.slug] || [],
      amount_minor: plan.amount_minor,
      currency: plan.currency,
      isFreemium: false
    };
  });

  // Order: Freemium, Monthly, Quarterly, Yearly
  const orderedPlans: DisplayPlan[] = [
    freemiumPlan,
    ...subscriptionPlans.sort((a, b) => {
      const order = ['monthly', 'quarterly', 'yearly'];
      return order.indexOf(a.slug) - order.indexOf(b.slug);
    })
  ];

  const handlePlanSelect = (plan: DisplayPlan) => {
    if (plan.isFreemium) {
      // Navigate to signup/auth for free users
      navigate('/auth');
      return;
    }
    
    const isAuth = requireAuth({ next: `/subscription?plan=${plan.id}` });
    if (!isAuth) return;
    onPlanSelect(plan);
  };

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? orderedPlans.length - 1 : prev - 1));
  }, [orderedPlans.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === orderedPlans.length - 1 ? 0 : prev + 1));
  }, [orderedPlans.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrevious, goToNext]);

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

  const currentPlan = orderedPlans[currentIndex];
  if (!currentPlan) return null;

  // Yearly is now "Most Popular"
  const isPopular = currentPlan.slug === 'yearly';
  const isFreemium = currentPlan.isFreemium;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8 pb-2">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-[1.15] sm:leading-[1.1] lg:leading-[1.08] tracking-tight pb-2">
          {t("subscription.choosePlan")}
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {t("subscription.choosePlanDesc")}
        </p>
      </div>

      {/* Plan Tabs */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center gap-1 p-1 bg-muted/50 rounded-xl border border-border">
          {orderedPlans.map((plan, index) => {
            const isActive = index === currentIndex;
            const isPlanFreemium = plan.isFreemium;
            const isPlanPopular = plan.slug === 'yearly';
            
            return (
              <button
                key={plan.id}
                onClick={() => setCurrentIndex(index)}
                className={cn(
                  "relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive 
                    ? isPlanFreemium
                      ? "bg-secondary text-secondary-foreground shadow-sm"
                      : "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  isPlanFreemium && !isActive && "border-e border-border/50 me-1 pe-5"
                )}
              >
                {plan.title}
                {isPlanPopular && (
                  <span className="absolute -top-2 -end-2 bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                    ★
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Carousel Container */}
      <div className="relative flex items-center justify-center gap-4 md:gap-8 px-4">
        {/* Left Arrow */}
        <Button
          variant="outline"
          size="icon"
          onClick={goToPrevious}
          className="h-12 w-12 rounded-full shrink-0 border-2 hover:bg-primary hover:text-primary-foreground transition-all duration-200"
          aria-label={t("common.previous")}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        {/* Plan Card */}
        <div className="w-full max-w-md">
          <Card 
            className={cn(
              "relative flex flex-col rounded-2xl border-2 transition-all duration-300 ease-out",
              isPopular ? 'border-primary shadow-lg shadow-primary/20' : 'border-border',
              isFreemium && 'border-muted-foreground/50'
            )}
          >
            {/* Popular Badge */}
            {isPopular && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-semibold">
                  {t("subscription.mostPopular")}
                </div>
              </div>
            )}
            
            {/* Freemium Badge */}
            {isFreemium && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                <div className="bg-muted text-muted-foreground px-4 py-1.5 rounded-full text-sm font-semibold border border-border">
                  {t("subscription.freemiumPlan.badge")}
                </div>
              </div>
            )}
            
            {/* Discount Badge - only for paid plans */}
            {!isFreemium && (
              <div className="absolute top-3 end-3">
                <div className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-xs font-bold shadow-sm animate-pulse">
                  {t("subscription.discount")}
                </div>
              </div>
            )}
            
            <CardHeader className="text-center pb-6 pt-8">
              <CardTitle className="text-2xl font-bold mb-2">{currentPlan.title}</CardTitle>
              <div className="mt-4">
                {!isFreemium && (
                  <div className="text-lg text-muted-foreground line-through mb-1">
                    ${(currentPlan.price * 2).toFixed(0)}
                  </div>
                )}
                <div>
                  <span className="text-4xl font-bold">
                    {isFreemium ? t("subscription.freemiumPlan.priceLabel") : `$${currentPlan.price}`}
                  </span>
                  {!isFreemium && (
                    <span className="text-muted-foreground ms-1">{currentPlan.period}</span>
                  )}
                </div>
                {!isFreemium && (
                  <div className="mt-2 text-sm font-medium text-green-600 dark:text-green-400">
                    {t("subscription.save")} ${currentPlan.price.toFixed(1)}
                  </div>
                )}
              </div>
              <CardDescription className="mt-4 min-h-[3rem] text-base">
                {currentPlan.description}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-grow space-y-3 pb-6">
              {currentPlan.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-0.5">
                    <Check className={cn(
                      "h-5 w-5 flex-shrink-0",
                      isFreemium ? "text-muted-foreground" : "text-primary"
                    )} />
                  </div>
                  <span className="text-sm text-foreground">{feature}</span>
                </div>
              ))}
              
              {/* What You Get benefit highlight */}
              {!isFreemium && (
                <div className="mt-4 pt-4 border-t border-border/50">
                  <p className="text-sm font-medium text-primary/90 leading-relaxed">
                    {t("subscription.accessHighlight")}
                  </p>
                </div>
              )}
            </CardContent>

            <CardFooter className="pt-6 pb-8">
              <Button 
                onClick={() => handlePlanSelect(currentPlan)}
                className={cn(
                  "w-full px-6 py-6 rounded-xl font-semibold text-base transition-all duration-200 ease-out hover:scale-[1.02]",
                  isFreemium 
                    ? 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                    : isPopular 
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30' 
                      : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                )}
                aria-label={isFreemium ? t("subscription.freemiumPlan.cta") : t("subscription.chooseAriaLabel", { plan: currentPlan.title })}
              >
                {isFreemium ? t("subscription.freemiumPlan.cta") : `${t("subscription.choose")} ${currentPlan.title}`}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Arrow */}
        <Button
          variant="outline"
          size="icon"
          onClick={goToNext}
          className="h-12 w-12 rounded-full shrink-0 border-2 hover:bg-primary hover:text-primary-foreground transition-all duration-200"
          aria-label={t("common.next")}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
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
