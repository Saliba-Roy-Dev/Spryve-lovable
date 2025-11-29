import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedSection } from "@/components/AnimatedSection";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface ComingSoonFeature {
  id: string;
  icon: string;
  title: string;
  description: string;
  detailed_description?: string;
  is_active: boolean;
  priority: number;
}

const ComingSoon = () => {
  const [features, setFeatures] = useState<ComingSoonFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);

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

  const handleCardClick = (featureId: string) => {
    const newExpandedState = expandedCard === featureId ? null : featureId;
    setExpandedCard(newExpandedState);
    
    if (newExpandedState) {
      window.history.pushState({ expandedCard: featureId }, '');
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

      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedCardIndex((prev) => {
          const nextIndex = (prev + 1) % features.length;
          // Scroll into view smoothly
          setTimeout(() => {
            const cards = document.querySelectorAll('[role="button"][aria-label*="Click to"]');
            cards[nextIndex]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 50);
          return nextIndex;
        });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedCardIndex((prev) => {
          const prevIndex = (prev - 1 + features.length) % features.length;
          // Scroll into view smoothly
          setTimeout(() => {
            const cards = document.querySelectorAll('[role="button"][aria-label*="Click to"]');
            cards[prevIndex]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 50);
          return prevIndex;
        });
      } else if (e.key === 'Enter' && features.length > 0) {
        e.preventDefault();
        handleCardClick(features[focusedCardIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard, focusedCardIndex, features]);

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
          <div className="relative flex flex-wrap justify-center gap-6 min-h-[400px] mb-12">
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
              <>
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="border-border/50 w-full max-w-[340px]">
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
              features.map((feature, index) => {
                const Icon = (Icons as any)[feature.icon] || Icons.Sparkles;
                const isExpanded = expandedCard === feature.id;
                const isHovered = hoveredCard === feature.id;
                const isFocused = focusedCardIndex === index;
                const hasExpandedSibling = !!expandedCard;

                return (
                  <motion.div
                    key={feature.id}
                    className={`relative ${
                      isExpanded ? 'z-20' : hasExpandedSibling ? 'z-0' : 'z-10'
                    }`}
                    initial={false}
                    animate={{
                      scale: isExpanded ? 1.05 : hasExpandedSibling && !isExpanded ? 0.95 : 1,
                      opacity: hasExpandedSibling && !isExpanded ? 0.3 : 1,
                      y: isExpanded ? -10 : 0,
                    }}
                    whileHover={!hasExpandedSibling && !isExpanded ? {
                      scale: 1.03,
                      y: -5,
                    } : {}}
                    transition={{
                      duration: isExpanded ? 0.3 : 0.2,
                      ease: [0.22, 0.61, 0.36, 1],
                    }}
                    style={{
                      width: isExpanded ? '90%' : 'auto',
                      maxWidth: isExpanded ? '800px' : '340px',
                    }}
                  >
                    <motion.div
                      animate={{
                        boxShadow: isFocused && !expandedCard 
                          ? '0 0 0 3px hsl(var(--primary) / 0.2), 0 8px 24px -6px hsl(var(--primary) / 0.3)'
                          : isExpanded
                            ? '0 10px 40px -10px hsl(var(--primary) / 0.2)'
                            : '0 1px 3px 0 rgb(0 0 0 / 0.1)',
                      }}
                      whileHover={!hasExpandedSibling && !isExpanded ? {
                        boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
                      } : {}}
                      transition={{
                        duration: 0.2,
                        ease: 'easeOut',
                      }}
                      className="rounded-lg"
                    >
                      <Card
                        className={`
                          border-2 transition-all duration-200 cursor-pointer
                          ${isExpanded 
                            ? 'border-primary' 
                            : isFocused && !expandedCard
                              ? 'border-primary shadow-none'
                              : isHovered
                                ? 'border-primary/50'
                                : 'border-border hover:border-primary/40'
                          }
                        `}
                        onClick={() => handleCardClick(feature.id)}
                        onMouseEnter={() => setHoveredCard(feature.id)}
                        onMouseLeave={() => setHoveredCard(null)}
                        onFocus={() => setFocusedCardIndex(index)}
                        tabIndex={0}
                        role="button"
                        aria-expanded={isExpanded}
                        aria-label={`${feature.title}. Click to ${isExpanded ? 'collapse' : 'expand'} details.`}
                      >
                      <CardContent className="p-6">
                        <AnimatePresence mode="wait">
                          {isExpanded ? (
                            <motion.div
                              key="expanded"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="space-y-4"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full flex-shrink-0">
                                    <Icon className="w-6 h-6 text-primary" />
                                  </div>
                                  <h3 className="text-2xl font-bold">{feature.title}</h3>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="flex-shrink-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedCard(null);
                                  }}
                                  aria-label="Close expanded view"
                                >
                                  <X className="w-5 h-5" />
                                </Button>
                              </div>
                              <p className="text-lg text-muted-foreground leading-relaxed text-left">
                                {feature.detailed_description || feature.description}
                              </p>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="collapsed"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col items-center text-center space-y-4"
                            >
                              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full">
                                <Icon className="w-6 h-6 text-primary" />
                              </div>
                              <h3 className="font-semibold text-xl">{feature.title}</h3>
                              <p className="text-muted-foreground leading-relaxed">
                                {feature.description}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </motion.div>
                </motion.div>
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
