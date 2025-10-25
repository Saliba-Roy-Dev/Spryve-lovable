import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin, Plug, TrendingUp, Zap, Trophy, Sprout, Brain, Mic, Database, BarChart3, ShieldCheck, Filter } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import SponsorsMarquee from "@/components/SponsorsMarquee";
import ProgramsFreeBanner from "@/components/ProgramsFreeBanner";
import TrustedPartnersBanner from "@/components/TrustedPartnersBanner";
import { goLearnMore } from "@/lib/learn-more";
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
            
            <Button size="lg" variant="outline" asChild className="h-14 px-8 text-lg transition-all duration-200 ease-out hover:scale-105 focus:scale-105" aria-label="Meet with the Team (opens Calendly in a new tab)">
              <a href="https://calendly.com/YOUR-CALENDLY-LINK" target="_blank" rel="noopener noreferrer">
                Meet with the Team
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
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-[#1A2030]/80 hover:bg-[#1A2030] flex items-center justify-center flex-shrink-0 transition-colors duration-200">
                  <Plug className="h-6 w-6 text-[#4B6BFF] icon-glow icon-breathe hover:brightness-110 active:brightness-125 hover:scale-[1.02] active:scale-[0.98]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Connectivity</h3>
                  <p className="text-muted-foreground text-lg">Linking ideas with tailored services that matter</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-[#1A2030]/80 hover:bg-[#1A2030] flex items-center justify-center flex-shrink-0 transition-colors duration-200">
                  <TrendingUp className="h-6 w-6 text-[#4B6BFF] icon-glow icon-breathe hover:brightness-110 active:brightness-125 hover:scale-[1.02] active:scale-[0.98]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Up-Skilling</h3>
                  <p className="text-muted-foreground text-lg">Sharpening entrepreneurial talent for lasting growth</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-[#1A2030]/80 hover:bg-[#1A2030] flex items-center justify-center flex-shrink-0 transition-colors duration-200">
                  <Zap className="h-6 w-6 text-[#4B6BFF] icon-glow icon-breathe hover:brightness-110 active:brightness-125 hover:scale-[1.02] active:scale-[0.98]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 text-2xl">Empowering</h3>
                  <p className="text-muted-foreground text-lg">Converting access and skills into thriving ventures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Programs Available for Free Banner */}
      <ProgramsFreeBanner />

      {/* Video Section */}
      <section className="relative z-10 py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Watch Our Story</h2>
            <p className="text-lg text-muted-foreground">
              Discover how we're transforming the startup ecosystem
            </p>
          </div>
          <div className="aspect-video w-full rounded-lg shadow-lg overflow-hidden bg-muted/20">
            <video controls className="w-full h-full object-cover" poster="/placeholder.svg" aria-label="Company introduction video">
              <source src="/videos/intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      {/* How We Help | Our Mission Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">How We Ignite</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <Award className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Tailored Opportunities</h3>
                    <p className="text-muted-foreground">Hand-picked programs that match your startup's stage and industry.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Rocket className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Aggregated Growth</h3>
                    <p className="text-muted-foreground">Streamline your journey with proven resources and strategic insights.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Globe className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Impactful Library</h3>
                    <p className="text-muted-foreground">Knowledge hub driving innovation and entrepreneurial growth.</p>
                  </div>
                </div>
              </div>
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
          <div className="flex flex-wrap justify-center gap-6">
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg hover:scale-105 transition-all duration-200 ease-out">
              <div className="flex items-center gap-4 mb-3">
                <Trophy className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-semibold text-justify">Entrepreneurship Competitions</h3>
              </div>
              <p className="text-muted-foreground text-center">Bootcamp programs transforming raw ideas into startup readiness</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg hover:scale-105 transition-all duration-200 ease-out">
              <div className="flex items-center gap-4 mb-3">
                <Sprout className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-semibold text-center">Startup Incubators</h3>
              </div>
              <p className="text-muted-foreground text-center">Nurturing early stage startups with mentorship and small pre-seed grants</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg hover:scale-105 transition-all duration-200 ease-out">
              <div className="flex items-center gap-4 mb-3">
                <Rocket className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-semibold">Accelerators</h3>
              </div>
              <p className="text-muted-foreground text-center">Fueling founders with equity investment and strategic mentorship</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg hover:scale-105 transition-all duration-200 ease-out">
              <div className="flex items-center gap-4 mb-3">
                <Brain className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-semibold">Business Resources</h3>
              </div>
              <p className="text-muted-foreground text-center">Smart and AI-Driven tools designed to accelerate startup building</p>
            </div>
            <div className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] p-6 rounded-xl bg-card border border-border hover:shadow-lg hover:scale-105 transition-all duration-200 ease-out">
              <div className="flex items-center gap-4 mb-3">
                <Mic className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="text-xl font-semibold">Podcasts</h3>
              </div>
              <p className="text-muted-foreground text-center">Conversations with visionary disruptors sparking entrepreneurial impact</p>
            </div>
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