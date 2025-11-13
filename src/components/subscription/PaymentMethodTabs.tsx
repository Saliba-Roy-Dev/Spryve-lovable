import { useState } from "react";
import { CreditCard, Building2, Wallet } from "lucide-react";
import { PurplCardCheckout } from "./PurplCardCheckout";
import { OMTTransferPanel } from "./OMTTransferPanel";
import { WishTransferPanel } from "./WishTransferPanel";
import type { SubscriptionPlan } from "@/pages/Subscription";
import { useNavigate } from "react-router-dom";

interface PaymentMethodTabsProps {
  selectedPlan: SubscriptionPlan;
  subscriptionId: string;
  customerEmail: string;
}

type PaymentMethod = 'card' | 'omt' | 'wish';

export function PaymentMethodTabs({ selectedPlan, subscriptionId, customerEmail }: PaymentMethodTabsProps) {
  const navigate = useNavigate();
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>('card');

  const methods = [
    { id: 'card' as const, label: 'Credit Card', icon: CreditCard, desc: 'Instant activation', available: true },
    { id: 'omt' as const, label: 'OMT Transfer', icon: Building2, desc: 'Coming soon', available: false },
    { id: 'wish' as const, label: 'Wish Transfer', icon: Wallet, desc: 'Coming soon', available: false },
  ];

  const handlePaymentSuccess = () => {
    navigate('/payment-callback?status=success');
  };

  return (
    <div className="space-y-6">
      {/* Tab Selector */}
      <div className="space-y-4">
        <div 
          className="grid grid-cols-3 gap-3 p-2 bg-card/50 rounded-xl ring-1 ring-white/10"
          role="tablist"
          aria-label="Payment methods"
        >
          {methods.map((method) => {
            const Icon = method.icon;
            const isActive = activeMethod === method.id;
            
            return (
              <button
                key={method.id}
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${method.id}`}
                onClick={() => method.available && setActiveMethod(method.id)}
                disabled={!method.available}
                className={`
                  relative flex flex-col items-center gap-2 px-4 py-4 rounded-lg
                  transition-all duration-200 ease-out
                  ${!method.available 
                    ? 'opacity-50 cursor-not-allowed bg-muted/30' 
                    : isActive 
                      ? 'bg-primary text-primary-foreground shadow-lg' 
                      : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                  }
                `}
              >
                <Icon className="w-6 h-6" />
                <div className="text-center">
                  <div className="text-sm font-medium">{method.label}</div>
                  <div className="text-xs opacity-70">{method.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
        
        <p className="text-sm text-muted-foreground text-center">
          Select your payment method and follow the instructions to complete your payment.
        </p>
      </div>

      {/* Tab Panels */}
      <div className="min-h-[400px]">
        {activeMethod === 'card' && (
          <div
            id="panel-card"
            role="tabpanel"
            aria-labelledby="tab-card"
            className="animate-in fade-in duration-200"
          >
            <PurplCardCheckout
              planKey={selectedPlan.slug as "monthly" | "quarterly" | "yearly"}
              amount={selectedPlan.amount_minor}
              currency={selectedPlan.currency}
              planTitle={selectedPlan.title}
            />
          </div>
        )}

        {activeMethod === 'omt' && (
          <div
            id="panel-omt"
            role="tabpanel"
            aria-labelledby="tab-omt"
            className="animate-in fade-in duration-200"
          >
            <OMTTransferPanel
              subscriptionId={subscriptionId}
              amount={selectedPlan.price}
              currency="USD"
            />
          </div>
        )}

        {activeMethod === 'wish' && (
          <div
            id="panel-wish"
            role="tabpanel"
            aria-labelledby="tab-wish"
            className="animate-in fade-in duration-200"
          >
            <WishTransferPanel
              subscriptionId={subscriptionId}
              amount={selectedPlan.price}
              currency="USD"
            />
          </div>
        )}
      </div>
    </div>
  );
}
