import { useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, Check, Loader2, Crown, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { SubscriptionPlan } from "@/pages/Subscription";
import { usePlans } from "@/hooks/usePlans";
import { useContentCounts } from "@/hooks/useContentCounts";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useCurrentSubscription } from "@/hooks/useCurrentSubscription";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface PlanCarouselProps {
  onPlanSelect: (plan: SubscriptionPlan) => void;
}

interface DisplayPlan extends SubscriptionPlan {
  isFreemium?: boolean;
}

const CYCLE_ORDER = ['monthly', 'quarterly', 'yearly'] as const;

export const PlanCarousel = ({ onPlanSelect }: PlanCarouselProps) => {
  const { t } = useLanguage();
  const { plans, loading, error } = usePlans();
  const { counts } = useContentCounts();
  const { requireAuth } = useRequireAuth();
  const { current: currentSub, loading: subLoading } = useCurrentSubscription();
  const navigate = useNavigate();
  
  const [currentIndex, setCurrentIndex] = useState(0);

  const selectedCycle = CYCLE_ORDER[currentIndex];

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

  // Build descriptions with explicit counts
  const freeDescription = counts
    ? t("subscription.freemiumPlan.descriptionWithCounts", {
        programs: String(counts.freePrograms),
        resources: String(counts.freeResources),
      })
    : t("subscription.freemiumPlan.description");

  const paidDescription = (slug: string) => {
    if (!counts) {
      if (slug === 'monthly') return t("subscription.planDescriptions.monthly");
      if (slug === 'quarterly') return t("subscription.planDescriptions.quarterly");
      return t("subscription.planDescriptions.yearly");
    }
    return t("subscription.paidPlan.descriptionWithCounts", {
      freePrograms: String(counts.freePrograms),
      freeResources: String(counts.freeResources),
      paidPrograms: String(counts.paidOnlyPrograms),
      paidResources: String(counts.paidOnlyResources),
    });
  };

  // Build paid plans array sorted by cycle order
  const paidPlans: DisplayPlan[] = plans.map((plan) => ({
    id: plan.id,
    slug: plan.slug,
    title: plan.name,
    price: plan.amount_minor / 100,
    period: plan.slug === 'monthly' ? t("subscription.perMonth") : plan.slug === 'quarterly' ? t("subscription.perQuarter") : t("subscription.perYear"),
    interval: plan.slug === 'monthly' ? 'month' : plan.slug === 'quarterly' ? 'quarter' : 'year',
    description: paidDescription(plan.slug),
    features: planFeatures[plan.slug] || [],
    amount_minor: plan.amount_minor,
    currency: plan.currency,
    isFreemium: false
  })).sort((a, b) => {
    return CYCLE_ORDER.indexOf(a.slug as any) - CYCLE_ORDER.indexOf(b.slug as any);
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
      if (e.key === 'ArrowLeft') goToPrevious();
      else if (e.key === 'ArrowRight') goToNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrevious, goToNext]);

  if (import.meta.env.DEV) {
    console.log('[PlanCarousel] render state:', { 
      plansCount: plans.length, 
      paidPlansCount: paidPlans.length, 
      loading, 
      subLoading, 
      error,
      currentSub: currentSub?.planSlug 
    });
  }

  if (loading || subLoading) {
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
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (paidPlans.length === 0) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="text-center py-8">
          <p className="text-muted-foreground text-sm">No plans available at the moment.</p>
          {import.meta.env.DEV && (
            <p className="text-xs text-muted-foreground/60 mt-2">
              Debug: plans.length={plans.length}, loading={String(loading)}, error={String(error)}
            </p>
          )}
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const displayedPlan = paidPlans[currentIndex];
  if (!displayedPlan) return null;

  const isPopular = displayedPlan.slug === 'yearly';
  const isCurrentPlan = currentSub?.planSlug === displayedPlan.slug;

  // Determine CTA text based on current plan comparison
  const getCtaText = (plan: DisplayPlan) => {
    if (!currentSub) return `${t("subscription.choose")} ${plan.title}`;
    if (currentSub.planSlug === plan.slug) return "Current Plan";
    
    const tierOrder = ['monthly', 'quarterly', 'yearly'];
    const currentTier = tierOrder.indexOf(currentSub.planSlug || '');
    const planTier = tierOrder.indexOf(plan.slug);
    
    if (planTier > currentTier) return `Upgrade to ${plan.title}`;
    return `Switch to ${plan.title}`;
  };

  // Format date for display
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 space-y-4">
      {/* Header */}
      <div className="text-center mb-2">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 leading-tight tracking-tight">
          {currentSub ? "Your Subscription" : t("subscription.choosePlan")}
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto">
          {currentSub
            ? "Manage your current plan or switch to a different one."
            : t("subscription.choosePlanDesc")}
        </p>
      </div>

      {/* Current Plan Banner */}
      {currentSub && (
        <div className="max-w-2xl mx-auto mb-4">
          <Card className="border-2 border-primary/50 bg-primary/5 rounded-xl">
            <CardHeader className="pb-3 pt-4 px-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-bold">{currentSub.planName}</CardTitle>
                  <Badge
                    variant={currentSub.status === 'active' || currentSub.status === 'trialing' ? 'default' : 'secondary'}
                    className={cn(
                      "text-[10px] capitalize",
                      (currentSub.status === 'active' || currentSub.status === 'trialing') && "bg-green-600 hover:bg-green-600 text-white"
                    )}
                  >
                    {currentSub.status === 'trialing' ? 'Trial' : currentSub.status}
                  </Badge>
                </div>
                {currentSub.amount !== null && (
                  <span className="text-sm font-semibold">
                    ${currentSub.amount}
                    {currentSub.interval && <span className="text-muted-foreground font-normal">/{currentSub.interval}</span>}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0 pb-4 px-5">
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {currentSub.nextBillingAt && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Next billing: {formatDate(currentSub.nextBillingAt)}</span>
                  </div>
                )}
                {currentSub.premiumUntil && (
                  <div className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Active until: {formatDate(currentSub.premiumUntil)}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment Cycle Selector */}
      <div className="flex justify-center">
        <ToggleGroup
          type="single"
          value={selectedCycle}
          onValueChange={(val) => {
            if (val) {
              const idx = CYCLE_ORDER.indexOf(val as any);
              if (idx !== -1) setCurrentIndex(idx);
            }
          }}
          className="bg-muted/50 rounded-lg p-1 border border-border"
        >
          {CYCLE_ORDER.map((cycle) => (
            <ToggleGroupItem
              key={cycle}
              value={cycle}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-md transition-all",
                selectedCycle === cycle && "bg-primary text-primary-foreground shadow-sm"
              )}
            >
              {t(`subscription.cycles.${cycle}`)}
              {currentSub?.planSlug === cycle && (
                <span className="ms-1 text-[10px] opacity-70">(current)</span>
              )}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {/* Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch justify-items-center">
          
          {/* Left Column Wrapper: Freemium */}
          <div className="w-full max-w-[420px] flex flex-col">
            {/* Spacer to match paid side */}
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
                  <div className="text-xs text-transparent select-none">&nbsp;</div>
                  <div>
                    <span className="text-2xl font-bold">{t("subscription.freemiumPlan.priceLabel")}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-transparent select-none">&nbsp;</div>
                </div>
                <CardDescription className="mt-1 min-h-[1.5rem] text-xs">
                  {freeDescription}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-grow space-y-1.5 pb-2 px-4">
                {planFeatures.freemium.map((feature, index) => (
                  <div key={index} className="flex items-start gap-1.5">
                    <Check className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground mt-0.5" />
                    <span className="text-xs text-foreground/80">{feature}</span>
                  </div>
                ))}
                
                <div className="mt-2 pt-2 border-t border-border/50">
                  <p className="text-[10px] font-medium text-muted-foreground/70 leading-relaxed">
                    {freeDescription}
                  </p>
                </div>
              </CardContent>

              <CardFooter className="pt-2 pb-4 px-4 mt-auto">
                <Button 
                  onClick={handleFreemiumSelect}
                  variant="outline"
                  className="w-full px-3 py-4 rounded-lg font-semibold text-xs transition-all duration-200"
                  aria-label={t("subscription.freemiumPlan.cta")}
                  disabled={!currentSub}
                >
                  {currentSub ? "Free Plan" : t("subscription.freemiumPlan.cta")}
                </Button>
              </CardFooter>
            </Card>
          </div>

          {/* Right Column Wrapper: Paid Carousel */}
          <div className="w-full max-w-[420px] flex flex-col">
            <div className="hidden lg:flex h-7 mb-3" />

            {/* Card Container with arrows */}
            <div className="relative flex-1">
              {/* Navigation Arrows - desktop */}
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
                  isCurrentPlan
                    ? 'border-green-500 shadow-lg shadow-green-500/10'
                    : isPopular
                    ? 'border-primary shadow-lg shadow-primary/20'
                    : 'border-border'
                )}
              >
                {/* Current Plan Badge */}
                {isCurrentPlan && (
                  <div className="absolute -top-2.5 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-green-600 text-white px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1">
                      <Crown className="h-3 w-3" />
                      Current Plan
                    </div>
                  </div>
                )}

                {/* Popular Badge (only if not current) */}
                {isPopular && !isCurrentPlan && (
                  <div className="absolute -top-2.5 left-1/2 transform -translate-x-1/2 z-10">
                    <div className="bg-primary text-primary-foreground px-2.5 py-0.5 rounded-full text-xs font-semibold">
                      {t("subscription.mostPopular")}
                    </div>
                  </div>
                )}
                
                {/* Discount Badge */}
                {!isCurrentPlan && (
                  <div className="absolute top-2 end-2">
                    <div className="bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded-full text-[9px] font-bold shadow-sm animate-pulse">
                      {t("subscription.discount")}
                    </div>
                  </div>
                )}
                
                <CardHeader className="text-center pb-2 pt-5 px-4">
                  <CardTitle className="text-lg font-bold mb-1">{displayedPlan.title}</CardTitle>
                  <div className="mt-1">
                    <div className="text-xs text-muted-foreground line-through">
                      ${(displayedPlan.price * 2).toFixed(0)}
                    </div>
                    <div>
                      <span className="text-2xl font-bold">${displayedPlan.price}</span>
                      <span className="text-muted-foreground ms-1 text-xs">{displayedPlan.period}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] font-medium text-green-600 dark:text-green-400">
                      {t("subscription.save")} ${displayedPlan.price.toFixed(0)}
                    </div>
                  </div>
                  <CardDescription className="mt-1 min-h-[1.5rem] text-xs">
                    {displayedPlan.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-grow space-y-1.5 pb-2 px-4">
                  {displayedPlan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-1.5">
                      <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary mt-0.5" />
                      <span className="text-xs text-foreground">{feature}</span>
                    </div>
                  ))}
                  
                  <div className="mt-2 pt-2 border-t border-border/50">
                    <p className="text-[10px] font-medium text-primary/90 leading-relaxed">
                      {t("subscription.accessHighlight")}
                    </p>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 pb-4 px-4 mt-auto">
                  <Button 
                    onClick={() => !isCurrentPlan && handlePlanSelect(displayedPlan)}
                    disabled={isCurrentPlan}
                    className={cn(
                      "w-full px-3 py-4 rounded-lg font-semibold text-xs transition-all duration-200 ease-out hover:scale-[1.02]",
                      isCurrentPlan
                        ? 'bg-green-600 hover:bg-green-600 text-white cursor-default'
                        : isPopular 
                        ? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30' 
                        : 'bg-secondary hover:bg-secondary/80 text-secondary-foreground'
                    )}
                    aria-label={getCtaText(displayedPlan)}
                  >
                    {getCtaText(displayedPlan)}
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
