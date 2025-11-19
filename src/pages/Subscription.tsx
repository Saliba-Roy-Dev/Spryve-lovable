import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { PlanSelection } from "@/components/subscription/PlanSelection";
import { PaymentBillingForm } from "@/components/subscription/PaymentBillingForm";
import { Confirmation } from "@/components/subscription/Confirmation";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useCurrentSubscription } from "@/hooks/useCurrentSubscription";
import { Button } from "@/components/ui/button";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { Eye } from "lucide-react";
import { usePlans } from "@/hooks/usePlans";
import { useToast } from "@/hooks/use-toast";

export interface SubscriptionPlan {
  id: string; // UUID from plans table
  slug: string;
  title: string;
  price: number;
  period: string;
  interval: string;
  description: string;
  features: string[];
  amount_minor: number; // Minor units (cents)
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
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>('choose');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const { isAdmin } = useIsAdmin();
  const { subscription } = useCurrentSubscription();
  const { plans } = usePlans();
  const { toast } = useToast();

  // Handle plan pre-selection from query params
  useEffect(() => {
    const planParam = searchParams.get('plan');
    if (planParam && plans.length > 0 && !selectedPlan) {
      const plan = plans.find(p => p.id === planParam);
      if (plan) {
        // Convert plan from DB to SubscriptionPlan format
        const planFeatures: Record<string, string[]> = {
          monthly: [
            "Premium resource library",
            "1-on-1 mentorship session",
            "Priority support",
            "Community forum access"
          ],
          quarterly: [
            "All monthly features",
            "Quarterly business review",
            "Startup toolkit access",
            "Networking events access",
            "Save 11% vs monthly"
          ],
          yearly: [
            "All quarterly features",
            "Annual strategy session",
            "Exclusive industry reports",
            "VIP event access",
            "Direct founder connections",
            "Save 17% vs monthly"
          ]
        };

        const subscriptionPlan: SubscriptionPlan = {
          id: plan.id,
          slug: plan.slug,
          title: plan.name,
          price: plan.amount_minor / 100,
          period: plan.slug === 'monthly' ? '/month' : plan.slug === 'quarterly' ? '/3 months' : '/year',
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
          title: "Plan unavailable",
          description: "The selected plan is no longer available. Please choose another plan.",
          variant: "destructive",
        });
      }
    }
  }, [searchParams, plans, selectedPlan, toast]);

  useEffect(() => {
    document.title = "Choose Your Subscription Plan - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Choose the perfect subscription plan for your startup journey. Access premium mentorship and exclusive networking opportunities.");
    }
  }, []);

  const handlePlanSelect = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setActiveTab('billing');
  };

  const handleBillingSubmit = (billing: BillingInfo, subId: string) => {
    setBillingInfo(billing);
    setSubscriptionId(subId);
    setActiveTab('confirm');
  };

  const handleManagePlan = () => {
    toast({
      title: "Manage Subscription",
      description: "Please contact support to manage your subscription or cancel your plan.",
    });
  };

  const tabLabels: Record<TabType, string> = {
    choose: 'Choose Plan',
    billing: 'Payment & Billing',
    confirm: 'Confirmation'
  };

  const tabOrder: TabType[] = ['choose', 'billing', 'confirm'];
  const currentIndex = tabOrder.indexOf(activeTab);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Admin Test Mode Banner */}
      {isAdmin && (
        <div className="border-b bg-primary/10 backdrop-blur-sm">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center justify-center gap-2 text-sm">
              <Eye className="h-4 w-4 text-primary" />
              <span className="font-medium text-primary">Admin Test Mode</span>
              <span className="text-muted-foreground">•</span>
              <span className="text-muted-foreground">All tabs unlocked for testing</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Tab Navigation */}
      <div className="border-b bg-card/50 sticky top-[var(--header-h)] z-40 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Subscription steps">
            {tabOrder.map((tab, index) => {
              const isActive = tab === activeTab;
              const isCompleted = index < currentIndex;
              const isDisabled = !isAdmin && index > currentIndex; // Admins can access all tabs
              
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
                      <span className="ml-1 text-xs opacity-50">(Test)</span>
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
          <PlanSelection 
            onPlanSelect={handlePlanSelect}
            currentPlanId={subscription?.plan_id}
            cancelAtPeriodEnd={subscription?.cancel_at_period_end}
            nextBillingAt={subscription?.next_billing_at}
            onManagePlan={handleManagePlan}
          />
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