import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedSection } from "@/components/AnimatedSection";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

interface ComingSoonFeature {
  id: string;
  icon: string;
  title: string;
  description: string;
  is_active: boolean;
  priority: number;
}

const ComingSoon = () => {
  const [features, setFeatures] = useState<ComingSoonFeature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const { data, error } = await supabase
          .from("coming_soon_features")
          .select("*")
          .eq("is_active", true)
          .order("priority", { ascending: true });

        if (error) throw error;
        setFeatures(data || []);
      } catch (error) {
        console.error("Failed to fetch coming soon features:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatures();
  }, []);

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
            {loading ? (
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="border-border/50">
                    <CardContent className="p-6">
                      <div className="flex flex-col items-center text-center space-y-4">
                        <Skeleton className="w-12 h-12 rounded-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-16 w-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : features.length > 0 ? (
              features.map((feature) => {
                // Dynamically get the icon component from lucide-react
                const Icon = (Icons as any)[feature.icon] || Icons.Sparkles;
                return (
                  <Card 
                    key={feature.id} 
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
              })
            ) : (
              <div className="col-span-3 text-center text-muted-foreground">
                No upcoming features at the moment. Check back soon!
              </div>
            )}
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
