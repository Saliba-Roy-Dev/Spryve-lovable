import { Sparkles, Compass, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedSection } from "@/components/AnimatedSection";

const ComingSoon = () => {
  const features = [
    {
      icon: Sparkles,
      title: "New Startup Tools",
      description: "Innovative resources and utilities designed to streamline your entrepreneurial workflow and boost productivity."
    },
    {
      icon: Compass,
      title: "Deeper Insights",
      description: "Advanced analytics and personalized recommendations to help you discover the perfect opportunities for your venture."
    },
    {
      icon: TrendingUp,
      title: "Enhanced Learning Experience",
      description: "Expanded educational content and interactive guides to accelerate your startup knowledge and skills."
    }
  ];

  return (
    <AnimatedSection>
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Coming Soon</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We're building new tools and experiences to support your startup journey. Stay tuned for upcoming features.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={index} 
                  className="border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-elegant"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center space-y-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-xl">{feature.title}</h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center gap-4 text-center">
            <p className="text-lg text-foreground">Want to be the first to know?</p>
            <Button 
              size="lg" 
              className="bg-gradient-primary hover:shadow-glow transition-all duration-200 hover:scale-105"
              asChild
            >
              <a href="#newsletter">
                Stay Updated
              </a>
            </Button>
          </div>
        </div>
      </section>
    </AnimatedSection>
  );
};

export default ComingSoon;
