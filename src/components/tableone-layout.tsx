import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin } from "lucide-react";
const TableOneLayout = () => {
  return <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="min-h-[70vh] py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[60vh]">
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Sparkles className="h-4 w-4 mr-2 text-primary" />
                <span className="text-sm font-medium text-primary">Welcome to Ignitia</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent leading-tight">
                Your Startup Journey Starts Here
              </h1>
              
              <p className="text-base lg:text-lg xl:text-xl text-muted-foreground mb-8 max-w-prose leading-relaxed">
                Connect with the perfect opportunities, programs, and resources to accelerate your entrepreneurial success.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 justify-center lg:justify-start">
                <Button size="lg" className="h-12 px-6 text-base bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
                  <Link to="/startup-programs">
                    Explore Programs
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-6 text-base" asChild>
                  <Link to="/auth?tab=signup">Get Started</Link>
                </Button>
              </div>
            </div>
            
            {/* Stats section moved to hero right column */}
            <div className="lg:col-span-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-6 lg:gap-8">
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start mb-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                      <Target className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">500+</div>
                      <div className="text-sm text-muted-foreground">Programs Listed</div>
                    </div>
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start mb-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                      <Users2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">10K+</div>
                      <div className="text-sm text-muted-foreground">Startups Connected</div>
                    </div>
                  </div>
                </div>
                <div className="text-center lg:text-left">
                  <div className="flex items-center justify-center lg:justify-start mb-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                      <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">95%</div>
                      <div className="text-sm text-muted-foreground">Success Rate</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      


      {/* Values Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6">
                Empowering Innovation Through Connection
              </h2>
              <p className="text-base lg:text-lg text-muted-foreground leading-relaxed max-w-prose">
                Ignitia bridges the gap between ambitious entrepreneurs and transformative opportunities. 
                We believe every great idea deserves the right platform to flourish and grow into something extraordinary.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-1 gap-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Heart className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Passion</h3>
                  <p className="text-muted-foreground text-sm">Fueling entrepreneurial dreams with unwavering dedication.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Innovation</h3>
                  <p className="text-muted-foreground text-sm">Embracing cutting-edge ideas that shape the future.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Trust</h3>
                  <p className="text-muted-foreground text-sm">Building lasting relationships based on transparency and integrity.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How We Help | Our Mission Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-6">How We Help</h2>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Award className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-base font-semibold mb-1">Curated Opportunities</h3>
                    <p className="text-muted-foreground text-sm">Hand-picked programs that match your startup's stage and industry.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Rocket className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-base font-semibold mb-1">Accelerated Growth</h3>
                    <p className="text-muted-foreground text-sm">Fast-track your journey with proven methodologies and expert guidance.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Globe className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-base font-semibold mb-1">Global Network</h3>
                    <p className="text-muted-foreground text-sm">Connect with a worldwide community of entrepreneurs and mentors.</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-6">Our Mission</h2>
              <p className="text-base lg:text-lg text-muted-foreground leading-relaxed mb-4 max-w-prose">
                To democratize access to entrepreneurial opportunities and create a world where every innovative 
                idea has the chance to make a meaningful impact.
              </p>
              <p className="text-muted-foreground leading-relaxed text-sm max-w-prose">
                We envision a future where geographical boundaries don't limit potential, where diversity drives 
                innovation, and where the next breakthrough solution can come from anywhere, supported by the 
                right ecosystem of resources and relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-center mb-10 lg:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">What We Offer</h2>
            <p className="text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive support for every stage of your entrepreneurial journey
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Target className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Incubator Programs</h3>
              <p className="text-muted-foreground text-sm">Early-stage support with mentorship, resources, and seed funding opportunities.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Rocket className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Accelerators</h3>
              <p className="text-muted-foreground text-sm">Intensive programs designed to rapidly scale your startup with expert guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Award className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Competitions</h3>
              <p className="text-muted-foreground text-sm">Showcase your innovation and compete for prizes, funding, and recognition.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Users2 className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Mentorship</h3>
              <p className="text-muted-foreground text-sm">Connect with experienced entrepreneurs and industry leaders for personalized guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Globe className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Networking Events</h3>
              <p className="text-muted-foreground text-sm">Access exclusive events to build valuable connections and partnerships.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Lightbulb className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-3">Resources Hub</h3>
              <p className="text-muted-foreground text-sm">Comprehensive library of tools, templates, and educational content.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-center mb-10 lg:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">Why Choose Ignitia</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-3">Trusted Platform</h3>
              <p className="text-muted-foreground text-sm">
                Verified programs and opportunities vetted by our expert team to ensure quality and legitimacy.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <Target className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-3">Perfect Matching</h3>
              <p className="text-muted-foreground text-sm">
                Advanced algorithms and human expertise combine to find opportunities that align with your goals.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <Users2 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-3">Community Support</h3>
              <p className="text-muted-foreground text-sm">
                Join thousands of entrepreneurs who support each other through challenges and celebrate successes.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border text-center">
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-3">Proven Results</h3>
              <p className="text-muted-foreground text-sm">
                Track record of successful startups that have grown through our platform and partner programs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter CTA Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="bg-gradient-primary rounded-2xl p-8 lg:p-12 text-center text-white">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
            <p className="text-lg mb-6 opacity-90 max-w-2xl mx-auto">
              Join thousands of entrepreneurs who have already discovered their perfect startup opportunity through Ignitia.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                className="bg-white/20 border-white/30 text-white placeholder:text-white/70"
              />
              <Button variant="secondary" className="whitespace-nowrap">
                Get Started
                <Mail className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

    </div>;
};
export default TableOneLayout;