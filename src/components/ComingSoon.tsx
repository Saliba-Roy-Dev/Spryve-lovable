import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import FeatureCard from "@/components/FeatureCard";
import { Sparkles, TrendingUp, Lightbulb } from "lucide-react";

const ComingSoon = () => {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);
  const cardIds = ['tools', 'insights', 'learning'];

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
  }, [expandedCard, focusedCardIndex]);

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

            <FeatureCard
              id="tools"
              icon={Sparkles}
              title="New Startup Tools"
              description="Innovative resources and utilities designed to streamline your entrepreneurial workflow and boost productivity."
              detailedDescription="Access cutting-edge tools that automate repetitive tasks, provide real-time analytics, and integrate seamlessly with your existing workflow. From project management to customer relationship tools, we're building solutions that save you time and help you focus on what matters most—growing your business."
              isExpanded={expandedCard === 'tools'}
              isHovered={hoveredCard === 'tools'}
              isFocused={focusedCardIndex === 0}
              hasExpandedSibling={!!expandedCard}
              onClick={() => handleCardClick('tools')}
              onHoverStart={() => setHoveredCard('tools')}
              onHoverEnd={() => setHoveredCard(null)}
            />
            
            <FeatureCard
              id="insights"
              icon={TrendingUp}
              title="Deeper Insights"
              description="Advanced analytics and personalized recommendations to help you discover the perfect opportunities for your venture."
              detailedDescription="Our AI-powered recommendation engine analyzes your startup profile, industry trends, and success patterns to surface the most relevant programs, resources, and connections. Get data-driven insights that help you make smarter decisions about which opportunities to pursue and when."
              isExpanded={expandedCard === 'insights'}
              isHovered={hoveredCard === 'insights'}
              isFocused={focusedCardIndex === 1}
              hasExpandedSibling={!!expandedCard}
              onClick={() => handleCardClick('insights')}
              onHoverStart={() => setHoveredCard('insights')}
              onHoverEnd={() => setHoveredCard(null)}
            />
            
            <FeatureCard
              id="learning"
              icon={Lightbulb}
              title="Enhanced Learning Experience"
              description="Expanded educational content and interactive guides to accelerate your startup knowledge and skills."
              detailedDescription="Dive into comprehensive learning modules covering everything from fundraising fundamentals to growth marketing strategies. Our interactive courses, expert-led workshops, and practical case studies are designed to help you master the essential skills needed at every stage of your entrepreneurial journey."
              isExpanded={expandedCard === 'learning'}
              isHovered={hoveredCard === 'learning'}
              isFocused={focusedCardIndex === 2}
              hasExpandedSibling={!!expandedCard}
              onClick={() => handleCardClick('learning')}
              onHoverStart={() => setHoveredCard('learning')}
              onHoverEnd={() => setHoveredCard(null)}
            />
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
