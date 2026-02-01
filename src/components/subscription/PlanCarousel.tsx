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
  
  // Default to yearly (index 2: monthly=0, quarterly=1, yearly=2)
  const [currentIndex, setCurrentIndex] = useState(2);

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

  // Build paid plans array only (no freemium)
  const paidPlans: DisplayPlan[] = plans.map((plan) => {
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
  }).sort((a, b) => {
    const order = ['monthly', 'quarterly', 'yearly'];
    return order.indexOf(a.slug) - order.indexOf(b.slug);
  });

  const handlePlanSelect = (plan: DisplayPlan) => {
    const isAuth = requireAuth({ next: `/subscription?plan=${plan.id}` });
    if (!isAuth) return;
    onPlanSelect(plan);
  };

  const handleFreemiumSelect = () => {
    navigate('/auth');
  };

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? paidPlans.length - 1 : prev - 1));
  }, [paidPlans.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === paidPlans.length - 1 ? 0 : prev + 1));
  }, [paidPlans.length]);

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
      <div className="max-w-5xl mx-auto">
        <div className="text-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">{t("subscription.loadingPlans")}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="text-center py-8">
          <p className="text-destructive text-sm">{t("subscription.loadError")}: {error}</p>
        </div>
      </div>
    );
  }

  const currentPlan = paidPlans[currentIndex];
  if (!currentPlan) return null;

  const isPopular = currentPlan.slug === 'yearly';

  return (
    <div className="max-w-6xl mx-auto px-4 space-y-4">
      {/* Header */}
      <div className="text-center mb-2">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 leading-tight tracking-tight">
          {t("subscription.choosePlan")}
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto">
          {t("subscription.choosePlanDesc")}
        </p>
      </div>

      {/* Two-Column Grid: Free | Paid — Both siblings, same row on lg+ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch justify-items-center">
        
        {/* Left Column Wrapper: Freemium */}
        <div className="w-full max-w-[420px] flex flex-col">
          {/* Spacer to match tabs height on paid side */}
          <div className="hidden lg:flex justify-center h-7 mb-3" />
          
          {/* Freemium Card */}
          <Card className="relative flex flex-col rounded-xl border border-muted-foreground/30 bg-muted/10 w-full h-full">
            {/* Freemium Badge */}
            <div className="absolute -top-2.5 left-1/2 transform -translate-x-1/2 z-10">
              <div className="bg-muted text-muted-foreground px-3 py-0.5 rounded-full text-xs font-semibold border border-border">
                {t("subscription.freemiumPlan.badge")}
              </div>
            </div>
            
            <CardHeader className="text-center pb-2 pt-5 px-4">
              <CardTitle className="text-lg font-bold mb-1">{t("subscription.freemiumPlan.title")}</CardTitle>
              <div className="mt-1">
                {/* Spacer to match strikethrough price line */}
                <div className="text-xs text-transparent select-none">&nbsp;</div>
                <div>
                  <span className="text-2xl font-bold">{t("subscription.freemiumPlan.priceLabel")}</span>
                </div>
                {/* Spacer to match save line */}
                <div className="mt-0.5 text-[10px] text-transparent select-none">&nbsp;</div>
              </div>
              <CardDescription className="mt-1 min-h-[1.5rem] text-xs">
                {t("subscription.freemiumPlan.description")}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex-grow space-y-1.5 pb-2 px-4">
              {planFeatures.freemium.map((feature, index) => (
                <div key={index} className="flex items-start gap-1.5">
                  <Check className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground mt-0.5" />
                  <span className="text-xs text-foreground/80">{feature}</span>
                </div>
              ))}
              
              {/* Spacer to match "What You Get" area */}
              <div className="mt-2 pt-2 border-t border-border/50">
                <p className="text-[10px] font-medium text-muted-foreground/70 leading-relaxed">
                  {t("subscription.freemiumPlan.description")}
                </p>
              </div>
            </CardContent>

            <CardFooter className="pt-2 pb-4 px-4 mt-auto">
              <Button 
                onClick={handleFreemiumSelect}
                variant="outline"
                className="w-full px-3 py-4 rounded-lg font-semibold text-xs transition-all duration-200"
                aria-label={t("subscription.freemiumPlan.cta")}
              >
                {t("subscription.freemiumPlan.cta")}
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right Column Wrapper: Paid Carousel */}
        <div className="w-full max-w-[420px] flex flex-col">
          {/* Paid Plan Tabs */}
          <div className="flex justify-center h-7 mb-3 w-full">
            <div className="inline-flex items-center gap-0.5 p-0.5 bg-muted/50 rounded-lg border border-border">
              {paidPlans.map((plan, index) => {
                const isActive = index === currentIndex;
                const isPlanPopular = plan.slug === 'yearly';
                
                return (
                  <button
                    key={plan.id}
                    onClick={() => setCurrentIndex(index)}
                    className={cn(
                      "relative px-2.5 py-1 text-xs font-medium rounded-md transition-all duration-200",
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    {plan.title}
                    {isPlanPopular && (
                      <span className="absolute -top-1.5 -end-1 bg-destructive text-destructive-foreground text-[8px] px-1 py-0.5 rounded-full font-bold">
                        ★
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card Container with absolute arrows */}
          <div className="relative w-full flex-1">
            {/* Navigation Arrows - absolutely positioned outside card */}
            <Button
              variant="outline"
              size="icon"
              onClick={goToPrevious}
              className="absolute -left-12 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full shrink-0 border hover:bg-primary hover:text-primary-foreground transition-all duration-200 z-10 bg-background hidden lg:flex"
              aria-label={t("common.previous")}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={goToNext}
              className="absolute -right-12 top-1/2 -translate-y-1/2 h-8 w-8 rounded-full shrink-0 border hover:bg-primary hover:text-primary-foreground transition-all duration-200 z-10 bg-background hidden lg:flex"
              aria-label={t("common.next")}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            {/* Paid Plan Card */}
            <Card 
              className={cn(
                "relative flex flex-col rounded-xl border-2 transition-all duration-300 ease-out w-full h-full",
                isPopular ? 'border-primary shadow-lg shadow-primary/20' : 'border-border'
              )}
            >
              {/* Popular Badge */}
              {isPopular && (
                <div className="absolute -top-2.5 left-1/2 transform -translate-x-1/2 z-10">
                  <div className="bg-primary text-primary-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold">
                    {t("subscription.mostPopular")}
                  </div>
                </div>
              )}
              
              {/* Discount Badge */}
              <div className="absolute top-2 end-2">
                <div className="bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded-full text-[9px] font-bold shadow-sm animate-pulse">
                  {t("subscription.discount")}
                </div>
              </div>
              
              <CardHeader className="text-center pb-2 pt-5 px-4">
                <CardTitle className="text-lg font-bold mb-1">{currentPlan.title}</CardTitle>
                <div className="mt-1">
                  <div className="text-xs text-muted-foreground line-through">
                    ${(currentPlan.price * 2).toFixed(0)}
                  </div>
                  <div>
                    <span className="text-2xl font-bold">${currentPlan.price}</span>
                    <span className="text-muted-foreground ms-1 text-xs">{currentPlan.period}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-green-600 dark:text-green-400">
                    {t("subscription.save")} ${currentPlan.price.toFixed(0)}
                  </div>
                </div>
                <CardDescription className="mt-1 min-h-[1.5rem] text-xs">
                  {currentPlan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow space-y-1.5 pb-2 px-4">
                {currentPlan.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-1.5">
                    <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary mt-0.5" />
                    <span className="text-xs text-foreground">{feature}</span>
                  </div>
                ))}
                
                {/* What You Get highlight */}
                <div className="mt-2 pt-2 border-t border-border/50">
                  <p className="text-[10px] font-medium text-primary/90 leading-relaxed">
                    {t("subscription.accessHighlight")}
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-2 pb-4 px-4 mt-auto">
                <Button 
                  onClick={() => handlePlanSelect(currentPlan)}
                  className={cn(
                    "w-full px-3 py-4 rounded-lg font-semibold text-xs transition-all duration-200 ease-out hover:scale-[1.02]",
                    isPopular 
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30' 
                      : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                  )}
                  aria-label={t("subscription.chooseAriaLabel", { plan: currentPlan.title })}
                >
                  {t("subscription.choose")} {currentPlan.title}
                </Button>
              </CardFooter>
            </Card>

            {/* Mobile arrows below card */}
            <div className="flex justify-center gap-4 mt-3 lg:hidden">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPrevious}
                className="h-8 w-8 rounded-full border hover:bg-primary hover:text-primary-foreground transition-all duration-200"
                aria-label={t("common.previous")}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNext}
                className="h-8 w-8 rounded-full border hover:bg-primary hover:text-primary-foreground transition-all duration-200"
                aria-label={t("common.next")}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="text-center max-w-xl mx-auto pt-2">
        <p className="text-xs text-muted-foreground">
          {t("subscription.needHelp")} <a href="/contact" className="text-primary hover:underline">{t("subscription.contactTeam")}</a> {t("subscription.forRecommendations")}
        </p>
      </div>
    </div>
  );
};
