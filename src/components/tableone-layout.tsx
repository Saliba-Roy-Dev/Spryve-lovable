import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin, Plug, TrendingUp, Zap, Trophy, Sprout, Brain, Mic, Database, BarChart3, ShieldCheck, Filter } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ProgramsFreeBanner from "@/components/ProgramsFreeBanner";
import TrustedPartnersBanner from "@/components/TrustedPartnersBanner";
import { goLearnMore } from "@/lib/learn-more";
import { motion } from "framer-motion";
import SparkleEffect from "@/components/SparkleEffect";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

interface TableOneLayoutProps {
  signupInfo?: any;
}
const TableOneLayout: React.FC<TableOneLayoutProps> = ({
  signupInfo
}) => {
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);

  const cardIds = ['competitions', 'incubators', 'accelerators', 'resources', 'podcasts'];

  const handleCardClick = (cardId: string) => {
    const newExpandedState = expandedCard === cardId ? null : cardId;
    setExpandedCard(newExpandedState);
    
    // Push state to history when expanding, to handle back button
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
      // Close expanded card with Escape
      if (e.key === 'Escape' && expandedCard) {
        setExpandedCard(null);
        window.history.back();
        return;
      }

      // Don't handle other keys if a card is expanded
      if (expandedCard) {
        if (e.key === 'Enter') {
          setExpandedCard(null);
          window.history.back();
        }
        return;
      }

      // Navigate between cards with arrow keys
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

  return <div className="min-h-screen">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center pb-6">
          
          
          <h1 className="text-5xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent md:text-7xl leading-[1.08] md:leading-[1.04] tracking-tight pb-4">
            Your Startup
            <br />
            Journey Starts Here
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">One-Stop Hub For Your Startup Growth </p>
          
          <div className="flex flex-col gap-6 items-center mb-16">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow transition-all duration-200 ease-out hover:scale-105 focus:scale-105" asChild>
                  <Link to="/programs">
                    Explore Programs
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" onClick={() => goLearnMore(navigate)}>
                Learn More
              </Button>
            </div>
            
            <Button size="lg" variant="outline" asChild className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" aria-label="Book a Call (opens Calendly in a new tab)">
              <a href={SCHEDULER_URL} target="_blank" rel="noopener noreferrer">
                Book a Call
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      


      {/* Short Description | Values Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Your Startup Journey Ignites Here</h2>
              <p className="text-muted-foreground leading-relaxed text-xl text-justify">
                Ignitia bridges the gap between ambitious entrepreneurs and transformative opportunities. 
                We believe every great idea deserves the right platform to flourish and grow into something extraordinary.
              </p>
            </div>
            <motion.div 
              className="space-y-6"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              transition={{ staggerChildren: 0.08 }}
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 pt-1">
                  <Plug className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Connectivity</h3>
                  <p className="text-muted-foreground text-lg">Linking ideas with tailored services that matter</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 pt-1">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Up-Skilling</h3>
                  <p className="text-muted-foreground text-lg">Sharpening entrepreneurial talent for lasting growth</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 pt-1">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Empowering</h3>
                  <p className="text-muted-foreground text-lg">Converting access and skills into thriving ventures</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Programs Available for Free Banner */}
      <ProgramsFreeBanner />

      {/* How We Help | Our Mission Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">How We Ignite</h2>
              <motion.div 
                className="space-y-6"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ staggerChildren: 0.08 }}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 pt-1">
                    <Award className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Tailored Opportunities</h3>
                    <p className="text-muted-foreground">Hand-picked programs that match your startup's stage and industry.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 pt-1">
                    <Rocket className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Aggregated Growth</h3>
                    <p className="text-muted-foreground">Streamline your journey with proven resources and strategic insights.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 pt-1">
                    <Globe className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Impactful Library</h3>
                    <p className="text-muted-foreground">Knowledge hub driving innovation and entrepreneurial growth.</p>
                  </div>
                </div>
              </motion.div>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6 text-justify">
                To democratize access to entrepreneurial opportunities and create a world where every innovative 
                idea has the chance to make a meaningful impact.
              </p>
              <p className="text-muted-foreground leading-relaxed text-justify text-lg">
                We envision a future where geographical boundaries don't limit potential, where diversity drives 
                innovation, and where the next breakthrough solution can come from anywhere, supported by the 
                right ecosystem of resources and relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Partners Banner */}
      <TrustedPartnersBanner />

      {/* Resources Hub Section */}
      <section id="what-we-offer" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">What We Offer</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Igniting Every Stage of Your Entrepreneurial Journey Through Our Resources Hub
            </p>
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

            {/* Competition Card */}
            <motion.div 
              className={`${expandedCard === 'competitions' ? 'absolute inset-0 z-20' : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'} p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary`}
              onClick={() => handleCardClick('competitions')}
              onHoverStart={() => setHoveredCard('competitions')}
              onHoverEnd={() => setHoveredCard(null)}
              tabIndex={0}
              role="button"
              aria-expanded={expandedCard === 'competitions'}
              aria-label="Entrepreneurship Competitions card. Press Enter to expand"
              whileHover={!expandedCard ? {
                scale: 1.03,
                boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
              } : {}}
              animate={{
                scale: expandedCard === 'competitions' ? 1 : expandedCard ? 0.96 : 1,
                opacity: expandedCard && expandedCard !== 'competitions' ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{
                boxShadow: expandedCard === 'competitions' ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
                borderColor: focusedCardIndex === 0 && !expandedCard ? 'hsl(var(--primary) / 0.5)' : expandedCard === 'competitions' ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))',
                pointerEvents: expandedCard && expandedCard !== 'competitions' ? 'none' : 'auto',
              }}
            >
              <SparkleEffect active={hoveredCard === 'competitions' && !expandedCard} />
              {expandedCard === 'competitions' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedCard(null);
                  }}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <div className="flex items-center gap-4 mb-3">
                <motion.div
                  whileHover={!expandedCard ? {
                    scale: [1, 1.1, 1],
                    rotate: [0, -5, 5, 0],
                  } : {}}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <Trophy className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-semibold">Entrepreneurship Competitions</h3>
              </div>
              <p className="text-muted-foreground text-center">Bootcamp programs transforming raw ideas into startup readiness</p>
              {expandedCard === 'competitions' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
                >
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    These intensive bootcamp-style competitions provide founders with structured frameworks to validate their ideas, 
                    build prototypes, and pitch to investors. Participants gain access to mentorship, workshops, and networking opportunities 
                    that help transform early-stage concepts into market-ready solutions. Many competitions offer prize money, in-kind services, 
                    and direct connections to accelerator programs.
                  </p>
                </motion.div>
              )}
            </motion.div>
            
            {/* Incubators Card */}
            <motion.div 
              className={`${expandedCard === 'incubators' ? 'absolute inset-0 z-20' : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'} p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary`}
              onClick={() => handleCardClick('incubators')}
              onHoverStart={() => setHoveredCard('incubators')}
              onHoverEnd={() => setHoveredCard(null)}
              tabIndex={0}
              role="button"
              aria-expanded={expandedCard === 'incubators'}
              aria-label="Startup Incubators card. Press Enter to expand"
              whileHover={!expandedCard ? {
                scale: 1.03,
                boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
              } : {}}
              animate={{
                scale: expandedCard === 'incubators' ? 1 : expandedCard ? 0.96 : 1,
                opacity: expandedCard && expandedCard !== 'incubators' ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{
                boxShadow: expandedCard === 'incubators' ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
                borderColor: focusedCardIndex === 1 && !expandedCard ? 'hsl(var(--primary) / 0.5)' : expandedCard === 'incubators' ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))',
                pointerEvents: expandedCard && expandedCard !== 'incubators' ? 'none' : 'auto',
              }}
            >
              <SparkleEffect active={hoveredCard === 'incubators' && !expandedCard} />
              {expandedCard === 'incubators' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedCard(null);
                  }}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <div className="flex items-center gap-4 mb-3">
                <motion.div
                  whileHover={!expandedCard ? {
                    scale: [1, 1.15, 1],
                    y: [0, -3, 0],
                  } : {}}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <Sprout className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-semibold text-center">Startup Incubators</h3>
              </div>
              <p className="text-muted-foreground text-center">Nurturing early stage startups with mentorship and small pre-seed grants</p>
              {expandedCard === 'incubators' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
                >
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Incubators provide a supportive environment for very early-stage startups to develop their business models and products. 
                    With flexible timelines and hands-on mentorship, incubators help founders navigate the crucial first steps of building 
                    a company. Programs typically include office space, advisory support, small grants or non-dilutive funding, and access 
                    to a community of fellow entrepreneurs and industry experts.
                  </p>
                </motion.div>
              )}
            </motion.div>
            
            {/* Accelerators Card */}
            <motion.div 
              className={`${expandedCard === 'accelerators' ? 'absolute inset-0 z-20' : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'} p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary`}
              onClick={() => handleCardClick('accelerators')}
              onHoverStart={() => setHoveredCard('accelerators')}
              onHoverEnd={() => setHoveredCard(null)}
              tabIndex={0}
              role="button"
              aria-expanded={expandedCard === 'accelerators'}
              aria-label="Accelerators card. Press Enter to expand"
              whileHover={!expandedCard ? {
                scale: 1.03,
                boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
              } : {}}
              animate={{
                scale: expandedCard === 'accelerators' ? 1 : expandedCard ? 0.96 : 1,
                opacity: expandedCard && expandedCard !== 'accelerators' ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{
                boxShadow: expandedCard === 'accelerators' ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
                borderColor: focusedCardIndex === 2 && !expandedCard ? 'hsl(var(--primary) / 0.5)' : expandedCard === 'accelerators' ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))',
                pointerEvents: expandedCard && expandedCard !== 'accelerators' ? 'none' : 'auto',
              }}
            >
              <SparkleEffect active={hoveredCard === 'accelerators' && !expandedCard} />
              {expandedCard === 'accelerators' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedCard(null);
                  }}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <div className="flex items-center gap-4 mb-3">
                <motion.div
                  whileHover={!expandedCard ? {
                    scale: [1, 1.12, 1],
                    rotate: [0, -8, 8, 0],
                    y: [0, -4, 0],
                  } : {}}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  <Rocket className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-semibold">Accelerators</h3>
              </div>
              <p className="text-muted-foreground text-center">Fueling founders with equity investment and strategic mentorship</p>
              {expandedCard === 'accelerators' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
                >
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Accelerators are intensive, time-bound programs designed to rapidly scale startups that have already achieved 
                    product-market fit. In exchange for equity, accelerators provide seed funding, strategic guidance, and direct 
                    access to investor networks. These programs culminate in demo days where founders pitch to rooms full of venture 
                    capitalists and angel investors, significantly increasing their chances of securing follow-on funding.
                  </p>
                </motion.div>
              )}
            </motion.div>
            
            {/* Business Resources Card */}
            <motion.div 
              className={`${expandedCard === 'resources' ? 'absolute inset-0 z-20' : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'} p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary`}
              onClick={() => handleCardClick('resources')}
              onHoverStart={() => setHoveredCard('resources')}
              onHoverEnd={() => setHoveredCard(null)}
              tabIndex={0}
              role="button"
              aria-expanded={expandedCard === 'resources'}
              aria-label="Business Resources card. Press Enter to expand"
              whileHover={!expandedCard ? {
                scale: 1.03,
                boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
              } : {}}
              animate={{
                scale: expandedCard === 'resources' ? 1 : expandedCard ? 0.96 : 1,
                opacity: expandedCard && expandedCard !== 'resources' ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{
                boxShadow: expandedCard === 'resources' ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
                borderColor: focusedCardIndex === 3 && !expandedCard ? 'hsl(var(--primary) / 0.5)' : expandedCard === 'resources' ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))',
                pointerEvents: expandedCard && expandedCard !== 'resources' ? 'none' : 'auto',
              }}
            >
              <SparkleEffect active={hoveredCard === 'resources' && !expandedCard} />
              {expandedCard === 'resources' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedCard(null);
                  }}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <div className="flex items-center gap-4 mb-3">
                <motion.div
                  whileHover={!expandedCard ? {
                    scale: [1, 1.1, 1.05, 1],
                  } : {}}
                  transition={{ duration: 0.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.5 }}
                >
                  <Brain className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-semibold">Business Resources</h3>
              </div>
              <p className="text-muted-foreground text-center">Smart and AI-Driven tools designed to accelerate startup building</p>
              {expandedCard === 'resources' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
                >
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Our curated library of business resources includes AI-powered tools, templates, frameworks, and software platforms 
                    that streamline critical startup operations. From financial modeling and pitch deck creation to market research 
                    and customer discovery, these resources help founders work more efficiently and make data-driven decisions. 
                    Many tools offer startup-friendly pricing or free tiers to support early-stage companies.
                  </p>
                </motion.div>
              )}
            </motion.div>
            
            {/* Podcasts Card */}
            <motion.div 
              className={`${expandedCard === 'podcasts' ? 'absolute inset-0 z-20' : 'w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]'} p-6 rounded-xl bg-card border cursor-pointer relative focus:outline-none focus:ring-2 focus:ring-primary`}
              onClick={() => handleCardClick('podcasts')}
              onHoverStart={() => setHoveredCard('podcasts')}
              onHoverEnd={() => setHoveredCard(null)}
              tabIndex={0}
              role="button"
              aria-expanded={expandedCard === 'podcasts'}
              aria-label="Podcasts card. Press Enter to expand"
              whileHover={!expandedCard ? {
                scale: 1.03,
                boxShadow: '0 8px 24px -6px hsl(var(--primary) / 0.3)',
              } : {}}
              animate={{
                scale: expandedCard === 'podcasts' ? 1 : expandedCard ? 0.96 : 1,
                opacity: expandedCard && expandedCard !== 'podcasts' ? 0 : 1,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              style={{
                boxShadow: expandedCard === 'podcasts' ? '0 20px 40px -10px hsl(var(--primary) / 0.4)' : undefined,
                borderColor: focusedCardIndex === 4 && !expandedCard ? 'hsl(var(--primary) / 0.5)' : expandedCard === 'podcasts' ? 'hsl(var(--primary) / 0.6)' : 'hsl(var(--border))',
                pointerEvents: expandedCard && expandedCard !== 'podcasts' ? 'none' : 'auto',
              }}
            >
              <SparkleEffect active={hoveredCard === 'podcasts' && !expandedCard} />
              {expandedCard === 'podcasts' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedCard(null);
                  }}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors z-30"
                  aria-label="Close"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <div className="flex items-center gap-4 mb-3">
                <motion.div
                  whileHover={!expandedCard ? {
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0],
                    y: [0, -2, 0],
                  } : {}}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                >
                  <Mic className="h-8 w-8 text-primary flex-shrink-0" aria-hidden="true" />
                </motion.div>
                <h3 className="text-xl font-semibold">Podcasts</h3>
              </div>
              <p className="text-muted-foreground text-center">Conversations with visionary disruptors sparking entrepreneurial impact</p>
              {expandedCard === 'podcasts' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                  className="mt-6 pt-6 border-t border-border overflow-y-auto max-h-[60vh]"
                >
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Learn from the journeys of successful entrepreneurs and industry leaders through carefully selected podcast series. 
                    These conversations cover fundraising strategies, scaling challenges, pivoting decisions, and lessons learned from 
                    both successes and failures. Whether you're commuting, working out, or taking a break, these audio resources provide 
                    inspiration and practical insights that you can apply to your own entrepreneurial journey.
                  </p>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>


      {/* Call to Action for Non-Authenticated Users */}
      {!user && <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Save Your Favorites?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">Sign Up For Free</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="bg-gradient-primary hover:shadow-glow h-12 px-8 text-lg">
                <Link to="/auth">Sign Up Free</Link>
              </Button>
              <Button variant="outline" asChild className="h-12 px-8 text-lg">
                <Link to="/programs">Explore Programs</Link>
              </Button>
            </div>
          </div>
        </section>}

    </div>;
};
export default TableOneLayout;