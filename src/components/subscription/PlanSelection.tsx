import { Check } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { SubscriptionPlan } from "@/pages/Subscription";

interface PlanSelectionProps {
  onPlanSelect: (plan: SubscriptionPlan) => void;
}

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: "monthly",
    title: "Monthly",
    price: 29,
    period: "/month",
    interval: "month",
    description: "Full access to all premium resources and personalized mentorship sessions.",
    features: [
      "Premium resource library",
      "1-on-1 mentorship session",
      "Priority support",
      "Community forum access"
    ]
  },
  {
    id: "quarterly",
    title: "Quarterly",
    price: 69,
    period: "/3 months",
    interval: "quarter",
    description: "Best value for committed entrepreneurs with quarterly business reviews.",
    features: [
      "All monthly features",
      "Quarterly business review",
      "Startup toolkit access",
      "Networking events access",
      "Save 20% vs monthly"
    ]
  },
  {
    id: "yearly",
    title: "Annual",
    price: 199,
    period: "/year",
    interval: "year",
    description: "Complete startup journey support with annual strategy planning and exclusive perks.",
    features: [
      "All quarterly features",
      "Annual strategy session",
      "Exclusive industry reports",
      "VIP event access",
      "Direct founder connections",
      "Save 43% vs monthly"
    ]
  }
];

export const PlanSelection = ({ onPlanSelect }: PlanSelectionProps) => {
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
          const isPopular = plan.id === 'quarterly';
          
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
              {isPopular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-primary text-primary-foreground px-4 py-1.5 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </div>
              )}
              
              <CardHeader className="text-center pb-6 pt-8">
                <CardTitle className="text-2xl font-bold mb-2">{plan.title}</CardTitle>
                <div className="mt-4">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground ml-1">{plan.period}</span>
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
              </CardContent>

              <CardFooter className="pt-6 pb-8">
                <Button 
                  onClick={() => onPlanSelect(plan)}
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
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="text-center mt-12 max-w-2xl mx-auto">
        <p className="text-muted-foreground mb-2">
          All plans include 14-day money-back guarantee
        </p>
        <p className="text-sm text-muted-foreground">
          Need help choosing? <a href="/contact" className="text-primary hover:underline">Contact our team</a> for personalized recommendations.
        </p>
      </div>
    </div>
  );
};