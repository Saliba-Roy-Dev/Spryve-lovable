import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Target, Users2, Flame } from "lucide-react";

const TableOneLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-8 py-4 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Flame className="h-7 w-7 mr-4 text-primary" />
            <span className="text-xl font-semibold text-primary">Welcome to Ignitia</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent">
            Your Startup
            <br />
            Journey Starts Here
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Connect with the perfect opportunities, programs, and resources to accelerate your entrepreneurial success.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg" 
              className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow transition-all duration-300"
              onClick={() => window.location.href = '/startup-programs'}
            >
              Explore Programs
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 rounded-2xl bg-card/50 border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                <Target className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Find Your Match</h3>
              <p className="text-muted-foreground">
                Discover programs that align perfectly with your startup's vision and goals.
              </p>
            </div>
            
            <div className="text-center p-8 rounded-2xl bg-card/50 border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-secondary/10 flex items-center justify-center">
                <Users2 className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Connect & Grow</h3>
              <p className="text-muted-foreground">
                Join a community of entrepreneurs and access valuable resources.
              </p>
            </div>
            
            <div className="text-center p-8 rounded-2xl bg-card/50 border border-border/50 hover:shadow-lg transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-accent/10 flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Accelerate Success</h3>
              <p className="text-muted-foreground">
                Get the support and mentorship you need to scale your startup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-16">
            Trusted by thousands of entrepreneurs
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                500+
              </div>
              <p className="text-lg text-muted-foreground">Programs Listed</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                10K+
              </div>
              <p className="text-lg text-muted-foreground">Startups Connected</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                95%
              </div>
              <p className="text-lg text-muted-foreground">Success Rate</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TableOneLayout;