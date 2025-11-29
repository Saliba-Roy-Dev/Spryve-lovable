import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import FeatureCard from "@/components/FeatureCard";
import * as LucideIcons from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ComingSoonFeature {
  id: string;
  icon: string;
  title: string;
  description: string;
  detailed_description: string | null;
  is_active: boolean;
  priority: number;
}

// Helper to get icon component from icon name string
const getIconComponent = (iconName: string) => {
  const Icons = LucideIcons as any;
  return Icons[iconName] || LucideIcons.Sparkles;
};

const ComingSoon = () => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);
  const [features, setFeatures] = useState<ComingSoonFeature[]>([]);
  const [loading, setLoading] = useState(true);
  
  const cardIds = features.map(f => f.id);

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const { data, error } = await supabase
        .from("coming_soon_features")
        .select("*")
        .eq("is_active", true)
        .order("priority", { ascending: true });

      if (error) throw error;
      setFeatures(data || []);
    } catch (error: any) {
      console.error("Failed to fetch coming soon features:", error);
      toast.error("Failed to load features");
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (cardId: string) => {
    const newExpandedState = expandedCard === cardId ? null : cardId;
    setExpandedCard(newExpandedState);
    
    if (newExpandedState) {
      window.history.pushState({ expandedCard: cardId }, '');
    }
  };

  // Handle browser back button
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (expandedCard) {
        event.preventDefault();
        setExpandedCard(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [expandedCard]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expandedCard) {
        setExpandedCard(null);
        window.history.back();
        return;
      }

      if (expandedCard) {
        if (e.key === 'Enter') {
          setExpandedCard(null);
          window.history.back();
        }
        return;
      }

      if (cardIds.length === 0) return;

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedCardIndex((prev) => (prev + 1) % cardIds.length);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedCardIndex((prev) => (prev - 1 + cardIds.length) % cardIds.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCardClick(cardIds[focusedCardIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard, focusedCardIndex, cardIds]);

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
          <div className="relative flex flex-wrap justify-center gap-6 min-h-[400px]">
            {/* Backdrop overlay when a card is expanded */}
            {expandedCard && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 rounded-xl"
                onClick={() => setExpandedCard(null)}
              />
            )}

            {loading ? (
              <div className="flex items-center justify-center w-full py-20">
                <p className="text-muted-foreground">Loading features...</p>
              </div>
            ) : features.length === 0 ? (
              <div className="flex items-center justify-center w-full py-20">
                <p className="text-muted-foreground">No upcoming features at this time.</p>
              </div>
            ) : (
              features.map((feature, index) => (
                <FeatureCard
                  key={feature.id}
                  id={feature.id}
                  icon={getIconComponent(feature.icon)}
                  title={feature.title}
                  description={feature.description}
                  detailedDescription={feature.detailed_description || undefined}
                  isExpanded={expandedCard === feature.id}
                  isHovered={hoveredCard === feature.id}
                  isFocused={focusedCardIndex === index}
                  hasExpandedSibling={!!expandedCard}
                  onClick={() => handleCardClick(feature.id)}
                  onHoverStart={() => setHoveredCard(feature.id)}
                  onHoverEnd={() => setHoveredCard(null)}
                />
              ))
            )}
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center gap-4 text-center mt-16">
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
