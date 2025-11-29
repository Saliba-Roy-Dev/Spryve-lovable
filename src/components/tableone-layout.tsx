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
import FeatureCard from "@/components/FeatureCard";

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
  
  // State for "What We Offer" section cards
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [focusedCardIndex, setFocusedCardIndex] = useState<number>(0);
  const cardIds = ['competitions', 'incubators', 'accelerators', 'resources', 'podcasts'];
  
  // State for "Values" section cards
  const [expandedValueCard, setExpandedValueCard] = useState<string | null>(null);
  const [hoveredValueCard, setHoveredValueCard] = useState<string | null>(null);
  const [focusedValueCardIndex, setFocusedValueCardIndex] = useState<number>(0);
  const valueCardIds = ['connectivity', 'upskilling', 'empowering'];

  const handleCardClick = (cardId: string) => {
    const newExpandedState = expandedCard === cardId ? null : cardId;
    setExpandedCard(newExpandedState);
    
    // Push state to history when expanding, to handle back button
    if (newExpandedState) {
      window.history.pushState({ expandedCard: cardId }, '');
    }
  };

  const handleValueCardClick = (cardId: string) => {
    const newExpandedState = expandedValueCard === cardId ? null : cardId;
    setExpandedValueCard(newExpandedState);
    
    // Push state to history when expanding, to handle back button
    if (newExpandedState) {
      window.history.pushState({ expandedValueCard: cardId }, '');
    }
  };

  // Handle browser back button
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (expandedCard) {
        event.preventDefault();
        setExpandedCard(null);
      }
      if (expandedValueCard) {
        event.preventDefault();
        setExpandedValueCard(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [expandedCard, expandedValueCard]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Determine which section is active based on expanded state
      const isValueSection = expandedValueCard !== null || (!expandedCard && document.activeElement?.closest('[data-section="values"]'));
      const currentExpandedCard = isValueSection ? expandedValueCard : expandedCard;
      const currentCardIds = isValueSection ? valueCardIds : cardIds;
      const currentFocusedIndex = isValueSection ? focusedValueCardIndex : focusedCardIndex;
      const setCurrentExpandedCard = isValueSection ? setExpandedValueCard : setExpandedCard;
      const setCurrentFocusedIndex = isValueSection ? setFocusedValueCardIndex : setFocusedCardIndex;
      const handleCurrentCardClick = isValueSection ? handleValueCardClick : handleCardClick;

      // Close expanded card with Escape
      if (e.key === 'Escape' && currentExpandedCard) {
        setCurrentExpandedCard(null);
        window.history.back();
        return;
      }

      // Don't handle other keys if a card is expanded
      if (currentExpandedCard) {
        if (e.key === 'Enter') {
          setCurrentExpandedCard(null);
          window.history.back();
        }
        return;
      }

      // Navigate between cards with arrow keys
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        setCurrentFocusedIndex((prev) => (prev + 1) % currentCardIds.length);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        setCurrentFocusedIndex((prev) => (prev - 1 + currentCardIds.length) % currentCardIds.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCurrentCardClick(currentCardIds[currentFocusedIndex]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedCard, expandedValueCard, focusedCardIndex, focusedValueCardIndex]);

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
            <div className="relative space-y-6" data-section="values">
              {/* Backdrop overlay when a card is expanded */}
              {expandedValueCard && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 rounded-xl -m-6"
                  onClick={() => setExpandedValueCard(null)}
                />
              )}

              <FeatureCard
                id="connectivity"
                icon={Plug}
                title="Connectivity"
                description="Linking ideas with tailored services that matter"
                detailedDescription="We connect entrepreneurs with the right resources, mentors, and opportunities at the right time. Our platform bridges the gap between innovative ideas and the ecosystem needed to bring them to life, ensuring no great concept goes unnoticed due to lack of connections."
                isExpanded={expandedValueCard === 'connectivity'}
                isHovered={hoveredValueCard === 'connectivity'}
                isFocused={focusedValueCardIndex === 0}
                hasExpandedSibling={!!expandedValueCard}
                onClick={() => handleValueCardClick('connectivity')}
                onHoverStart={() => setHoveredValueCard('connectivity')}
                onHoverEnd={() => setHoveredValueCard(null)}
                className="relative"
                interactive={false}
              />

              <FeatureCard
                id="upskilling"
                icon={TrendingUp}
                title="Up-Skilling"
                description="Sharpening entrepreneurial talent for lasting growth"
                detailedDescription="Through curated learning resources, workshops, and expert guidance, we help entrepreneurs develop the skills they need to navigate challenges and scale their ventures. From technical expertise to leadership development, we provide the tools for continuous growth."
                isExpanded={expandedValueCard === 'upskilling'}
                isHovered={hoveredValueCard === 'upskilling'}
                isFocused={focusedValueCardIndex === 1}
                hasExpandedSibling={!!expandedValueCard}
                onClick={() => handleValueCardClick('upskilling')}
                onHoverStart={() => setHoveredValueCard('upskilling')}
                onHoverEnd={() => setHoveredValueCard(null)}
                className="relative"
                interactive={false}
              />

              <FeatureCard
                id="empowering"
                icon={Zap}
                title="Empowering"
                description="Converting access and skills into thriving ventures"
                detailedDescription="We empower entrepreneurs to transform their knowledge and connections into sustainable, impactful businesses. By providing not just access but also the strategic guidance and support needed to execute, we help turn potential into tangible success stories."
                isExpanded={expandedValueCard === 'empowering'}
                isHovered={hoveredValueCard === 'empowering'}
                isFocused={focusedValueCardIndex === 2}
                hasExpandedSibling={!!expandedValueCard}
                onClick={() => handleValueCardClick('empowering')}
                onHoverStart={() => setHoveredValueCard('empowering')}
                onHoverEnd={() => setHoveredValueCard(null)}
                className="relative"
                interactive={false}
              />
            </div>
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

            <FeatureCard
              id="competitions"
              icon={Trophy}
              title="Entrepreneurship Competitions"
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