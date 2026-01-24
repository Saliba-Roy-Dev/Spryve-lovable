import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { PlanSelection } from "@/components/subscription/PlanSelection";
import { PaymentBillingForm } from "@/components/subscription/PaymentBillingForm";
import { Confirmation } from "@/components/subscription/Confirmation";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { Button } from "@/components/ui/button";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { Eye } from "lucide-react";
import { usePlans } from "@/hooks/usePlans";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEOHead } from "@/components/SEOHead";
import { StructuredData, createWebPageSchema } from "@/components/StructuredData";

export interface SubscriptionPlan {
  id: string;
  slug: string;
  title: string;
  price: number;
  period: string;
  interval: string;
  description: string;
  features: string[];
  amount_minor: number;
  currency: string;
}

export interface BillingInfo {
  fullName: string;
  company?: string;
  country: string;
  city: string;
  addressLine1: string;
  addressLine2?: string;
  email: string;
  phone: string;
  vatId?: string;
}

type TabType = 'choose' | 'billing' | 'confirm';

const Subscription = () => {
  const { t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('choose');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const { isAdmin } = useIsAdmin();
  const { plans } = usePlans();
  const { toast } = useToast();

  useEffect(() => {
    const planParam = searchParams.get('plan');
    if (planParam && plans.length > 0 && !selectedPlan) {
      const plan = plans.find(p => p.id === planParam);
      if (plan) {
        const planFeatures: Record<string, string[]> = {
          monthly: [
            t("subscription.features.premiumLibrary"),
            t("subscription.features.mentorship"),
            t("subscription.features.prioritySupport"),
            t("subscription.features.communityAccess")
          ],
          quarterly: [
            t("subscription.features.allMonthly"),
            t("subscription.features.quarterlyReview"),
            t("subscription.features.startupToolkit"),
            t("subscription.features.networkingEvents"),
            t("subscription.features.saveQuarterly")
          ],
          yearly: [
            t("subscription.features.allQuarterly"),
            t("subscription.features.annualStrategy"),
            t("subscription.features.industryReports"),
            t("subscription.features.vipEvents"),
            t("subscription.features.founderConnections"),
            t("subscription.features.saveYearly")
          ]
        };

        const subscriptionPlan: SubscriptionPlan = {
          id: plan.id,
          slug: plan.slug,
          title: plan.name,
          price: plan.amount_minor / 100,
          period: plan.slug === 'monthly' ? t("subscription.perMonth") : plan.slug === 'quarterly' ? t("subscription.perQuarter") : t("subscription.perYear"),
          interval: plan.slug === 'monthly' ? 'month' : plan.slug === 'quarterly' ? 'quarter' : 'year',
          description: plan.description || '',
          features: planFeatures[plan.slug] || [],
          amount_minor: plan.amount_minor,
          currency: plan.currency,
        };

        setSelectedPlan(subscriptionPlan);
        setActiveTab('billing');
      } else if (!plan.is_active) {
        toast({
          title: t("subscription.planUnavailable"),
          description: t("subscription.planUnavailableDesc"),
          variant: "destructive",
        });
      }
    }
  }, [searchParams, plans, selectedPlan, toast, t]);

  useEffect(() => {
    document.title = t("subscription.pageTitle");
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", t("subscription.metaDescription"));
    }
  }, [t]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setActiveTab('billing');
  };

  const handleBillingSubmit = (billing: BillingInfo, subId: string) => {
    setBillingInfo(billing);
    setSubscriptionId(subId);
    setActiveTab('confirm');
  };

  const tabLabels: Record<TabType, string> = {
    choose: t("subscription.tabs.choosePlan"),
    billing: t("subscription.tabs.billing"),
    confirm: t("subscription.tabs.confirmation")
  };

  const tabOrder: TabType[] = ['choose', 'billing', 'confirm'];
  const currentIndex = tabOrder.indexOf(activeTab);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Spryve Pro - Pricing"
        description="Choose the right Spryve subscription plan for your startup journey. Access premium programs, resources, and mentorship."
        path="/subscription"
      />
      <StructuredData schemas={[
        createWebPageSchema(
          'Spryve Pro - Pricing',
          'Choose the right subscription plan for your startup.',
          '/subscription',
          'WebPage',
          [{ name: 'Home', path: '/' }, { name: 'Subscription' }]
        )
      ]} />
      <Navigation />
      
      {/* Admin Test Mode Banner */}
      {isAdmin && (
        <div className="border-b bg-primary/10 backdrop-blur-sm">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center justify-center gap-2 text-sm">
              <Eye className="h-4 w-4 text-primary" />
              <span className="font-medium text-primary">{t("subscription.adminTestMode")}</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">{t("subscription.adminTestModeDesc")}</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Tab Navigation */}
      <div className="border-b bg-card/50 sticky top-[var(--header-h)] z-40 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto" aria-label={t("subscription.stepsLabel")}>
            {tabOrder.map((tab, index) => {
              const isActive = tab === activeTab;
              const isCompleted = index < currentIndex;
              const isDisabled = !isAdmin && index > currentIndex;
              
              return (
                <button
                  key={tab}
                  onClick={() => !isDisabled && setActiveTab(tab)}
                  disabled={isDisabled}
                  className={`
                    relative px-6 py-4 text-sm font-medium whitespace-nowrap
                    transition-all duration-200 ease-out
                    ${isActive 
                      ? 'text-primary border-b-2 border-primary' 
                      : isCompleted || isAdmin
                      ? 'text-muted-foreground hover:text-foreground cursor-pointer'
                      : 'text-muted-foreground/50 cursor-not-allowed'
                    }
                  `}
                  aria-current={isActive ? 'step' : undefined}
                  aria-disabled={isDisabled}
                >
                  <span className="flex items-center gap-2">
                    {isCompleted && (
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                    {tabLabels[tab]}
                    {isAdmin && index > currentIndex && (
                      <span className="ms-1 text-xs opacity-50">({t("subscription.test")})</span>
                    )}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-[calc(var(--header-h)+3rem)]">
        {/* Contact/Call Tab */}
        <StickyOnScroll offset={8} className="mb-8">
          <div className="px-1">
            <ContactCallTab />
          </div>
        </StickyOnScroll>

        {activeTab === 'choose' && (
          <PlanSelection onPlanSelect={handlePlanSelect} />
        )}
        
        {activeTab === 'billing' && selectedPlan && (
          <PaymentBillingForm
            selectedPlan={selectedPlan}
            onSubmit={handleBillingSubmit}
            onBack={() => setActiveTab('choose')}
          />
        )}
        
        {activeTab === 'confirm' && (
          <Confirmation />
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Subscription;
