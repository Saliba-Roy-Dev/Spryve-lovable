import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Rocket, Globe, Zap, Award, Trophy, Sprout, Brain, Mic, TrendingUp, Plug } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ProgramsFreeBanner from "@/components/ProgramsFreeBanner";
import TrustedPartnersBanner from "@/components/TrustedPartnersBanner";
import { goLearnMore } from "@/lib/learn-more";
import { motion } from "framer-motion";
import FeatureCard from "@/components/FeatureCard";
import { AnimatedSection } from "@/components/AnimatedSection";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

interface TableOneLayoutProps {
  signupInfo?: any;
}

const TableOneLayout: React.FC<TableOneLayoutProps> = ({ signupInfo }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State for "What We Offer" section cards
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);
  const cardIds = ['competitions', 'incubators', 'accelerators', 'resources', 'podcasts'];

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
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center pb-6">
          <motion.h1 
            className="text-5xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent md:text-7xl leading-[1.08] md:leading-[1.04] tracking-tight pb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
          >
            Build Faster.
            <br />
            Scale Smarter.
          </motion.h1>
          
          <motion.p 
            className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
          >
            Spryve is a global startup ecosystem connecting founders to programs, resources, learning, and opportunities — all in one place.
          </motion.p>
          
          <motion.div 
            className="flex flex-col gap-6 items-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-200 ease-out hover:scale-105 focus:scale-105" 
                asChild
              >
                <Link to="/auth?tab=signup">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" 
                onClick={() => goLearnMore(navigate)}
              >
                Explore the Ecosystem
              </Button>
            </div>
            
            <Button 
              size="lg" 
              variant="outline" 
              asChild 
              className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" 
              aria-label="Book a Call (opens Calendly in a new tab)"
            >
              <a href={SCHEDULER_URL} target="_blank" rel="noopener noreferrer">
                Book a Call
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Value Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Everything Your Startup Needs — Without the Noise</h2>
              <p className="text-muted-foreground leading-relaxed text-xl text-justify">
                Spryve removes friction by bringing the right opportunities, knowledge, and community into one focused platform. We connect ambitious founders with transformative resources.
              </p>
            </div>
            <div className="space-y-6">
              <motion.div
                className="flex items-start space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <div className="flex-shrink-0 pt-1">
                  <Rocket className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Launch Faster</h3>
                  <p className="text-muted-foreground text-lg">Access curated accelerators, competitions, and funding programs tailored to your startup stage.</p>
                </div>
              </motion.div>
              <motion.div
                className="flex items-start space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <div className="flex-shrink-0 pt-1">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Build Smarter</h3>
                  <p className="text-muted-foreground text-lg">Discover tools, playbooks, and insights designed for founders who execute.</p>
                </div>
              </motion.div>
              <motion.div
                className="flex items-start space-x-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <div className="flex-shrink-0 pt-1">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Grow Globally</h3>
                  <p className="text-muted-foreground text-lg">Connect with founders, mentors, and opportunities across regions.</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Programs Available for Free Banner */}
      <AnimatedSection>
        <ProgramsFreeBanner />
      </AnimatedSection>

      {/* How We Help Section */}
      <AnimatedSection>
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">How Spryve Works</h2>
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
                      <h3 className="text-lg font-semibold mb-2">Accelerated Growth</h3>
                      <p className="text-muted-foreground">Streamline your journey with proven resources and strategic insights.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 pt-1">
                      <Globe className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Global Reach</h3>
                      <p className="text-muted-foreground">Knowledge hub driving innovation and entrepreneurial growth worldwide.</p>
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
      </AnimatedSection>

      {/* Trusted Partners Banner */}
      <AnimatedSection>
        <TrustedPartnersBanner />
      </AnimatedSection>

      {/* What We Offer Section */}
      <AnimatedSection>
        <section id="what-we-offer" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">What We Offer</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to launch, build, and scale — organized and accessible.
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

              <FeatureCard
                id="competitions"
                icon={Trophy}
                title="Startup Competitions"
                description="Bootcamp programs transforming raw ideas into startup readiness"
                detailedDescription="These intensive bootcamp-style competitions provide founders with structured frameworks to validate their ideas, build prototypes, and pitch to investors. Participants gain access to mentorship, workshops, and networking opportunities that help transform early-stage concepts into market-ready solutions. Many competitions offer prize money, in-kind services, and direct connections to accelerator programs."
                isExpanded={expandedCard === 'competitions'}
                isHovered={hoveredCard === 'competitions'}
                isFocused={focusedCardIndex === 0}
                hasExpandedSibling={!!expandedCard}
                onClick={() => handleCardClick('competitions')}
                onHoverStart={() => setHoveredCard('competitions')}
                onHoverEnd={() => setHoveredCard(null)}
              />
              
              <FeatureCard
                id="incubators"
                icon={Sprout}
                title="Startup Incubators"
                description="Nurturing early stage startups with mentorship and small pre-seed grants"
                detailedDescription="Incubators provide a supportive environment for very early-stage startups to develop their business models and products. With flexible timelines and hands-on mentorship, incubators help founders navigate the crucial first steps of building a company. Programs typically include office space, advisory support, small grants or non-dilutive funding, and access to a community of fellow entrepreneurs and industry experts."
                isExpanded={expandedCard === 'incubators'}
                isHovered={hoveredCard === 'incubators'}
                isFocused={focusedCardIndex === 1}
                hasExpandedSibling={!!expandedCard}
                onClick={() => handleCardClick('incubators')}
                onHoverStart={() => setHoveredCard('incubators')}
                onHoverEnd={() => setHoveredCard(null)}
              />
              
              <FeatureCard
                id="accelerators"
                icon={Rocket}
                title="Accelerators"
                description="Fueling founders with equity investment and strategic mentorship"
                detailedDescription="Accelerators are intensive, time-bound programs designed to rapidly scale startups that have already achieved product-market fit. In exchange for equity, accelerators provide seed funding, strategic guidance, and direct access to investor networks. These programs culminate in demo days where founders pitch to rooms full of venture capitalists and angel investors, significantly increasing their chances of securing follow-on funding."
                isExpanded={expandedCard === 'accelerators'}
                isHovered={hoveredCard === 'accelerators'}
                isFocused={focusedCardIndex === 2}
                hasExpandedSibling={!!expandedCard}
                onClick={() => handleCardClick('accelerators')}
                onHoverStart={() => setHoveredCard('accelerators')}
                onHoverEnd={() => setHoveredCard(null)}
              />
              
              <FeatureCard
                id="resources"
                icon={Brain}
                title="Business Resources"
                description="Smart and AI-Driven tools designed to accelerate startup building"
                detailedDescription="Our curated library of business resources includes AI-powered tools, templates, frameworks, and software platforms that streamline critical startup operations. From financial modeling and pitch deck creation to market research and customer discovery, these resources help founders work more efficiently and make data-driven decisions. Many tools offer startup-friendly pricing or free tiers to support early-stage companies."
                isExpanded={expandedCard === 'resources'}
                isHovered={hoveredCard === 'resources'}
                isFocused={focusedCardIndex === 3}
                hasExpandedSibling={!!expandedCard}
                onClick={() => handleCardClick('resources')}
                onHoverStart={() => setHoveredCard('resources')}
                onHoverEnd={() => setHoveredCard(null)}
              />
              
              <FeatureCard
                id="podcasts"
                icon={Mic}
                title="Podcasts"
                description="Conversations with visionary disruptors sparking entrepreneurial impact"
                detailedDescription="Learn from the journeys of successful entrepreneurs and industry leaders through carefully selected podcast series. These conversations cover fundraising strategies, scaling challenges, pivoting decisions, and lessons learned from both successes and failures. Whether you're commuting, working out, or taking a break, these audio resources provide inspiration and practical insights that you can apply to your own entrepreneurial journey."
                isExpanded={expandedCard === 'podcasts'}
                isHovered={hoveredCard === 'podcasts'}
                isFocused={focusedCardIndex === 4}
                hasExpandedSibling={!!expandedCard}
                onClick={() => handleCardClick('podcasts')}
                onHoverStart={() => setHoveredCard('podcasts')}
                onHoverEnd={() => setHoveredCard(null)}
              />
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* Call to Action for Non-Authenticated Users */}
      {!user && (
        <AnimatedSection>
          <section className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Your Startup Journey Starts Here
              </h2>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                Join Spryve and move forward with clarity and momentum.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-200 ease-out hover:scale-105" 
                  asChild
                >
                  <Link to="/auth?tab=signup">
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105" 
                  asChild
                >
                  <Link to="/programs">
                    Explore Launch Paths
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        </AnimatedSection>
      )}
    </div>
  );
};

export default TableOneLayout;
