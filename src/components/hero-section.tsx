import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Target, Users } from "lucide-react";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-subtle overflow-hidden">
      {/* Background Elements - z-index 0 and pointer-events-none to not block mobile menu */}
      <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[size:60px_60px] pointer-events-none z-0" />
      <div className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-20 left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none z-0" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pb-4">
        {/* Badge */}
        <Badge variant="secondary" className="mb-6 px-4 py-2 bg-primary/10 text-primary border-primary/20">
          <Sparkles className="w-4 h-4 mr-2" />
          Connecting Innovation & Opportunity
        </Badge>

        {/* Main Heading */}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-[1.08] md:leading-[1.06] tracking-tight pb-2">
          Find Your Perfect
          <span className="block bg-gradient-hero bg-clip-text text-transparent">
            Startup Journey
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
          Discover competitions, incubators, and accelerators that match your startup's vision. 
          Connect with the right opportunities to fuel your entrepreneurial success.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-6 items-center mb-12">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-gradient-primary hover:shadow-glow transition-all duration-300 text-lg px-8 py-6"
            >
              Explore Programs
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 py-6 border-primary/20 hover:bg-primary/5"
            >
              How It Works
            </Button>
          </div>
          
          <Button
            size="lg"
            asChild
            className="bg-gradient-primary text-lg px-8 py-6 transition-all duration-200 ease-out hover:scale-105 focus:scale-105 hover:bg-[#3DDAD7] hover:text-[#9B5DE5] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#3DDAD7]"
            aria-label="Book a Call (opens Calendly in a new tab)"
          >
            <a href={SCHEDULER_URL} target="_blank" rel="noopener noreferrer">
              Book a Call
            </a>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <div className="text-2xl font-bold">500+</div>
            <div className="text-muted-foreground">Programs Listed</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div className="text-2xl font-bold">10K+</div>
            <div className="text-muted-foreground">Startups Connected</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div className="text-2xl font-bold">95%</div>
            <div className="text-muted-foreground">Success Rate</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;