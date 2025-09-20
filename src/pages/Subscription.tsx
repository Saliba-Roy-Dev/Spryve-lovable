import { useEffect } from "react";
import { Check, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { ComingSoonGate } from "@/components/coming-soon-gate";

const Subscription = () => {
  useEffect(() => {
    document.title = "Choose Your Subscription Plan - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Choose the perfect subscription plan for your startup journey. From free to premium plans with exclusive benefits.");
    }
  }, []);

  const subscriptionPlans = [
    {
      title: "Freemium",
      price: "Free",
      period: "",
      description: "Perfect for getting started with basic startup resources and community access.",
      features: ["Access to basic resources", "Community forum access", "Monthly newsletter"],
      popular: true,
      ctaText: "Get Started Free"
    },
    {
      title: "1 Month",
      price: "$29",
      period: "/month",
      description: "Full access to all premium resources and personalized mentorship sessions.",
      features: ["All freemium features", "Premium resource library", "1-on-1 mentorship session", "Priority support"],
      popular: false,
      ctaText: "Choose Monthly"
    },
    {
      title: "3 Months",
      price: "$69",
      period: "/3 months",
      description: "Best value for committed entrepreneurs with quarterly business reviews.",
      features: ["All monthly features", "Quarterly business review", "Startup toolkit access", "Networking events access"],
      popular: false,
      ctaText: "Choose Quarterly"
    },
    {
      title: "1 Year",
      price: "$199",
      period: "/year",
      description: "Complete startup journey support with annual strategy planning and exclusive perks.",
      features: ["All quarterly features", "Annual strategy session", "Exclusive industry reports", "VIP event access", "Direct founder connections"],
      popular: false,
      ctaText: "Choose Yearly"
    }
  ];

  return (
    <ComingSoonGate section="subscription">
      <div className="min-h-screen bg-background">
        <Navigation />
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
              Choose Your Subscription Plan
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Accelerate your startup journey with the right plan for your needs. 
              From free resources to premium mentorship and exclusive networking opportunities.
            </p>
          </div>
        </div>
      </div>

      {/* Subscription Plans */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {subscriptionPlans.map((plan, index) => (
            <Card 
              key={index} 
              className={`relative transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:border-primary/30 ${
                plan.popular ? 'border-primary shadow-md' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-xl font-bold">{plan.title}</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-primary">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <CardDescription className="mt-4 min-h-[3rem] flex items-center">
                  {plan.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </CardContent>

              <CardFooter className="pt-6">
                <Button 
                  className={`w-full ${
                    plan.popular 
                      ? 'bg-gradient-primary hover:shadow-glow' 
                      : 'bg-secondary hover:bg-secondary/80'
                  } transition-all duration-300`}
                  aria-label={`Choose ${plan.title} subscription plan`}
                >
                  {plan.ctaText}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Additional Info */}
        <div className="text-center mt-12 max-w-2xl mx-auto">
          <p className="text-muted-foreground mb-4">
            All plans include 14-day money-back guarantee. No setup fees or hidden charges.
          </p>
          <p className="text-sm text-muted-foreground">
            Need help choosing? <a href="#contact" className="text-primary hover:underline">Contact our team</a> for personalized recommendations.
          </p>
        </div>
      </div>
      <Footer />
      </div>
    </ComingSoonGate>
  );
};

export default Subscription;