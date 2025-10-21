import { useState, useEffect } from "react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { PlanSelection } from "@/components/subscription/PlanSelection";
import { PaymentBillingForm } from "@/components/subscription/PaymentBillingForm";
import { PurplPayment } from "@/components/subscription/PurplPayment";
import { Confirmation } from "@/components/subscription/Confirmation";

export interface SubscriptionPlan {
  id: string;
  title: string;
  price: number;
  period: string;
  interval: string;
  description: string;
  features: string[];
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

type TabType = 'choose' | 'billing' | 'purpl' | 'confirm';

const Subscription = () => {
  const [activeTab, setActiveTab] = useState<TabType>('choose');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [billingInfo, setBillingInfo] = useState<BillingInfo | null>(null);
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);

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
    setActiveTab('purpl');
  };

  const handlePaymentSuccess = () => {
    setActiveTab('confirm');
  };

  const handlePaymentCancel = () => {
    setActiveTab('billing');
  };

  const tabLabels: Record<TabType, string> = {
    choose: 'Choose Plan',
    billing: 'Payment & Billing',
    purpl: 'Secure Payment',
    confirm: 'Confirmation'
  };

  const tabOrder: TabType[] = ['choose', 'billing', 'purpl', 'confirm'];
  const currentIndex = tabOrder.indexOf(activeTab);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Tab Navigation */}
      <div className="border-b bg-card/50 sticky top-16 z-10 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Subscription steps">
            {tabOrder.map((tab, index) => {
              const isActive = tab === activeTab;
              const isCompleted = index < currentIndex;
              const isDisabled = index > currentIndex;
              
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
                      : isCompleted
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
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
        
        {activeTab === 'purpl' && selectedPlan && billingInfo && subscriptionId && (
          <PurplPayment
            selectedPlan={selectedPlan}
            billingInfo={billingInfo}
            subscriptionId={subscriptionId}
            onSuccess={handlePaymentSuccess}
            onCancel={handlePaymentCancel}
          />
        )}
        
        {activeTab === 'confirm' && selectedPlan && (
          <Confirmation
            selectedPlan={selectedPlan}
            subscriptionId={subscriptionId}
          />
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Subscription;