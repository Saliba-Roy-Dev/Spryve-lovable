import { useEffect, useState, lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Rocket, Globe, Zap, Award, Trophy, Sprout, Brain, Mic, TrendingUp, Plug } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { goLearnMore } from "@/lib/learn-more";
import { motion } from "framer-motion";
import { AnimatedSection, AnimatedChild } from "@/components/AnimatedSection";

// Lazy load below-fold components for better initial load performance
const ProgramsFreeBanner = lazy(() => import("@/components/ProgramsFreeBanner"));
const TrustedPartnersBanner = lazy(() => import("@/components/TrustedPartnersBanner"));
const FeatureCard = lazy(() => import("@/components/FeatureCard"));

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

// Simple fallback for lazy loaded sections
const SectionFallback = () => (
  <div className="w-full py-8 flex items-center justify-center">
    <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
  </div>
);

interface TableOneLayoutProps {
  signupInfo?: any;
}

// Component to render "Spryve" with proper LTR direction in RTL context
const SpryveText = ({ className = "" }: { className?: string }) => (
  <span dir="ltr" className={`inline-block ${className}`}>Spryve</span>
);

const TableOneLayout: React.FC<TableOneLayoutProps> = ({
  signupInfo
}) => {
  const { user } = useAuth();
  const { t, dir } = useLanguage();
  const navigate = useNavigate();

  // State for "What We Offer" section cards
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  
  const handleCardClick = (cardId: string) => {
    const newExpandedState = expandedCard === cardId ? null : cardId;
    setExpandedCard(newExpandedState);
    if (newExpandedState) {
      window.history.pushState({
        expandedCard: cardId
      }, '');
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

  // Handle keyboard navigation (Escape to close expanded card)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expandedCard) {
        setExpandedCard(null);
        window.history.back();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard]);

  // Helper to render hero body with Spryve in LTR
  const renderHeroBody = () => {
    const bodyText = t('home.heroBody');
    // Split on "Spryve" and wrap it in LTR span
    const parts = bodyText.split('Spryve');
    if (parts.length === 1) {
      return bodyText;
    }
    return (
      <>
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < parts.length - 1 && <SpryveText />}
          </span>
        ))}
      </>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 py-[32px]">
        <div className="max-w-4xl mx-auto text-center pb-6">
          <motion.h1 
            className="text-5xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent md:text-7xl leading-[1.08] md:leading-[1.04] tracking-tight pb-4"
            style={{ textAlign: 'center', unicodeBidi: 'plaintext' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {t('home.heroTitle')}
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
            style={{ textAlign: 'center', unicodeBidi: 'plaintext' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {renderHeroBody()}
          </motion.p>
          
          <motion.div 
            className="flex flex-col gap-6 items-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <div className={`flex flex-col sm:flex-row gap-4 justify-center ${dir === 'rtl' ? 'sm:flex-row-reverse' : ''}`}>
              <Button 
                size="lg" 
                className={`h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-200 ease-out hover:scale-105 focus:scale-105 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
                asChild
              >
                <Link to="/auth?tab=signup">
                  {t('home.ctaPrimary')}
                  <ArrowRight className={`h-5 w-5 ${dir === 'rtl' ? 'me-2 rotate-180' : 'ms-2'}`} />
                </Link>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" 
                onClick={() => goLearnMore(navigate)}
              >
                {t('home.ctaSecondary')}
              </Button>
            </div>
            
            {SCHEDULER_URL && (
              <Button 
                size="lg" 
                variant="outline" 
                asChild 
                className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" 
                aria-label={t('home.bookACall')}
              >
                <a href={SCHEDULER_URL} target="_blank" rel="noopener noreferrer">
                  {t('home.bookACall')}
                </a>
              </Button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Value Section */}
      <AnimatedSection animation="fade-up">
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
              <AnimatedSection animation="fade-right" delay={0.1}>
                <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ textAlign: 'start' }}>
                  {t('home.value.title')}
                </h2>
                <p className="text-muted-foreground leading-relaxed text-xl" style={{ textAlign: 'start' }}>
                  {t('home.value.description')}
                </p>
              </AnimatedSection>
              <AnimatedSection animation="fade-left" delay={0.2} staggerChildren={0.1}>
                <div className="space-y-6">
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Rocket className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="font-semibold mb-2 text-2xl">{t('home.value.launchFaster')}</h3>
                        <p className="text-muted-foreground text-lg">{t('home.value.launchFasterDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Zap className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="font-semibold mb-2 text-2xl">{t('home.value.buildSmarter')}</h3>
                        <p className="text-muted-foreground text-lg">{t('home.value.buildSmarterDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Globe className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="font-semibold mb-2 text-2xl">{t('home.value.growGlobally')}</h3>
                        <p className="text-muted-foreground text-lg">{t('home.value.growGloballyDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Programs Available for Free Banner */}
      <AnimatedSection animation="fade-up" delay={0.1}>
        <Suspense fallback={<SectionFallback />}>
          <ProgramsFreeBanner />
        </Suspense>
      </AnimatedSection>

      {/* How We Help Section */}
      <AnimatedSection animation="fade-up">
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12">
              <AnimatedSection animation="fade-right" delay={0.1} staggerChildren={0.1}>
                <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ textAlign: 'start' }}>
                  {t('home.howWeWork.title')}
                </h2>
                <div className="space-y-6">
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Award className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="text-lg font-semibold mb-2">{t('home.howWeWork.tailoredTitle')}</h3>
                        <p className="text-muted-foreground">{t('home.howWeWork.tailoredDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Rocket className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="text-lg font-semibold mb-2">{t('home.howWeWork.acceleratedTitle')}</h3>
                        <p className="text-muted-foreground">{t('home.howWeWork.acceleratedDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                  <AnimatedChild>
                    <div className={`flex items-start gap-4 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
                      <div className="flex-shrink-0 pt-1">
                        <Globe className="h-6 w-6 text-primary" />
                      </div>
                      <div style={{ textAlign: 'start' }}>
                        <h3 className="text-lg font-semibold mb-2">{t('home.howWeWork.globalTitle')}</h3>
                        <p className="text-muted-foreground">{t('home.howWeWork.globalDesc')}</p>
                      </div>
                    </div>
                  </AnimatedChild>
                </div>
              </AnimatedSection>
              <AnimatedSection animation="fade-left" delay={0.2}>
                <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ textAlign: 'start' }}>
                  {t('home.mission.title')}
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6" style={{ textAlign: 'start' }}>
                  {t('home.mission.description1')}
                </p>
                <p className="text-muted-foreground leading-relaxed text-lg" style={{ textAlign: 'start' }}>
                  {t('home.mission.description2')}
                </p>
              </AnimatedSection>
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Trusted Partners Banner */}
      <AnimatedSection animation="scale" delay={0.1}>
        <Suspense fallback={<SectionFallback />}>
          <TrustedPartnersBanner />
        </Suspense>
      </AnimatedSection>

      {/* What We Offer Section */}
      <AnimatedSection animation="fade-up">
        <section id="what-we-offer" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">{t('home.whatWeOffer.title')}</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t('home.whatWeOffer.subtitle')}</p>
            </div>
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

              <Suspense fallback={<div className="h-64 w-72 bg-card/50 rounded-xl animate-pulse" />}>
                <FeatureCard 
                  id="competitions" 
                  icon={Trophy} 
                  title={t('home.whatWeOffer.competitions.title')}
                  description={t('home.whatWeOffer.competitions.description')}
                  detailedDescription={t('home.whatWeOffer.competitions.detailed')}
                  isExpanded={expandedCard === 'competitions'} 
                  isHovered={hoveredCard === 'competitions'} 
                  hasExpandedSibling={!!expandedCard} 
                  onClick={() => handleCardClick('competitions')} 
                  onHoverStart={() => setHoveredCard('competitions')} 
                  onHoverEnd={() => setHoveredCard(null)} 
                />
              </Suspense>
              
              <Suspense fallback={<div className="h-64 w-72 bg-card/50 rounded-xl animate-pulse" />}>
                <FeatureCard 
                  id="incubators" 
                  icon={Sprout} 
                  title={t('home.whatWeOffer.incubators.title')}
                  description={t('home.whatWeOffer.incubators.description')}
                  detailedDescription={t('home.whatWeOffer.incubators.detailed')}
                  isExpanded={expandedCard === 'incubators'} 
                  isHovered={hoveredCard === 'incubators'} 
                  hasExpandedSibling={!!expandedCard} 
                  onClick={() => handleCardClick('incubators')} 
                  onHoverStart={() => setHoveredCard('incubators')} 
                  onHoverEnd={() => setHoveredCard(null)} 
                />
              </Suspense>
              
              <Suspense fallback={<div className="h-64 w-72 bg-card/50 rounded-xl animate-pulse" />}>
                <FeatureCard 
                  id="accelerators" 
                  icon={Rocket} 
                  title={t('home.whatWeOffer.accelerators.title')}
                  description={t('home.whatWeOffer.accelerators.description')}
                  detailedDescription={t('home.whatWeOffer.accelerators.detailed')}
                  isExpanded={expandedCard === 'accelerators'} 
                  isHovered={hoveredCard === 'accelerators'} 
                  hasExpandedSibling={!!expandedCard} 
                  onClick={() => handleCardClick('accelerators')} 
                  onHoverStart={() => setHoveredCard('accelerators')} 
                  onHoverEnd={() => setHoveredCard(null)} 
                />
              </Suspense>
              
              <Suspense fallback={<div className="h-64 w-72 bg-card/50 rounded-xl animate-pulse" />}>
                <FeatureCard 
                  id="resources" 
                  icon={Brain} 
                  title={t('home.whatWeOffer.resources.title')}
                  description={t('home.whatWeOffer.resources.description')}
                  detailedDescription={t('home.whatWeOffer.resources.detailed')}
                  isExpanded={expandedCard === 'resources'} 
                  isHovered={hoveredCard === 'resources'} 
                  hasExpandedSibling={!!expandedCard} 
                  onClick={() => handleCardClick('resources')} 
                  onHoverStart={() => setHoveredCard('resources')} 
                  onHoverEnd={() => setHoveredCard(null)} 
                />
              </Suspense>
              
              <Suspense fallback={<div className="h-64 w-72 bg-card/50 rounded-xl animate-pulse" />}>
                <FeatureCard 
                  id="podcasts" 
                  icon={Mic} 
                  title={t('home.whatWeOffer.podcasts.title')}
                  description={t('home.whatWeOffer.podcasts.description')}
                  detailedDescription={t('home.whatWeOffer.podcasts.detailed')}
                  isExpanded={expandedCard === 'podcasts'} 
                  isHovered={hoveredCard === 'podcasts'} 
                  hasExpandedSibling={!!expandedCard} 
                  onClick={() => handleCardClick('podcasts')} 
                  onHoverStart={() => setHoveredCard('podcasts')} 
                  onHoverEnd={() => setHoveredCard(null)} 
                />
              </Suspense>
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Call to Action for Non-Authenticated Users */}
      {!user && (
        <AnimatedSection animation="scale">
          <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
            <div className="max-w-4xl mx-auto text-center">
              <AnimatedSection animation="fade-up" delay={0.1}>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  {t('home.cta.title')}
                </h2>
              </AnimatedSection>
              <AnimatedSection animation="fade-up" delay={0.2}>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                  {t('home.cta.subtitle')}
                </p>
              </AnimatedSection>
              <AnimatedSection animation="fade-up" delay={0.3}>
                <div className={`flex flex-col sm:flex-row gap-4 justify-center ${dir === 'rtl' ? 'sm:flex-row-reverse' : ''}`}>
                  <Button 
                    size="lg" 
                    className={`h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-200 ease-out hover:scale-105 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}
                    asChild
                  >
                    <Link to="/auth?tab=signup">
                      {t('home.ctaPrimary')}
                      <ArrowRight className={`h-5 w-5 ${dir === 'rtl' ? 'me-2 rotate-180' : 'ms-2'}`} />
                    </Link>
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105" 
                    asChild
                  >
                    <Link to="/programs">
                      {t('home.exploreLaunchPaths')}
                    </Link>
                  </Button>
                </div>
              </AnimatedSection>
            </div>
          </section>
        </AnimatedSection>
      )}
    </div>
  );
};

export default TableOneLayout;