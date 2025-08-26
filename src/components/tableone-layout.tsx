import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin } from "lucide-react";

const TableOneLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-6 py-3 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Sparkles className="h-5 w-5 mr-2 text-primary" />
            <span className="text-base font-medium text-primary">Welcome to Ignitia</span>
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

      {/* Short Description | Values Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Empowering Innovation Through Connection
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Ignitia bridges the gap between ambitious entrepreneurs and transformative opportunities. 
                We believe every great idea deserves the right platform to flourish and grow into something extraordinary.
              </p>
            </div>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Passion</h3>
                  <p className="text-muted-foreground">Fueling entrepreneurial dreams with unwavering dedication.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-6 w-6 text-secondary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Innovation</h3>
                  <p className="text-muted-foreground">Embracing cutting-edge ideas that shape the future.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Trust</h3>
                  <p className="text-muted-foreground">Building lasting relationships based on transparency and integrity.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How We Help | Our Mission Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">How We Help</h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <Award className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Curated Opportunities</h3>
                    <p className="text-muted-foreground">Hand-picked programs that match your startup's stage and industry.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Rocket className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Accelerated Growth</h3>
                    <p className="text-muted-foreground">Fast-track your journey with proven methodologies and expert guidance.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Globe className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Global Network</h3>
                    <p className="text-muted-foreground">Connect with a worldwide community of entrepreneurs and mentors.</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                To democratize access to entrepreneurial opportunities and create a world where every innovative 
                idea has the chance to make a meaningful impact.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                We envision a future where geographical boundaries don't limit potential, where diversity drives 
                innovation, and where the next breakthrough solution can come from anywhere, supported by the 
                right ecosystem of resources and relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">What We Offer</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive support for every stage of your entrepreneurial journey
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Target className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Incubator Programs</h3>
              <p className="text-muted-foreground">Early-stage support with mentorship, resources, and seed funding opportunities.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Rocket className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Accelerators</h3>
              <p className="text-muted-foreground">Intensive programs designed to rapidly scale your startup with expert guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Award className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Competitions</h3>
              <p className="text-muted-foreground">Showcase your innovation and compete for prizes, funding, and recognition.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Users2 className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Mentorship</h3>
              <p className="text-muted-foreground">Connect with experienced entrepreneurs and industry leaders for personalized guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Globe className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Networking Events</h3>
              <p className="text-muted-foreground">Access exclusive events to build valuable connections and partnerships.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Lightbulb className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Resources Hub</h3>
              <p className="text-muted-foreground">Comprehensive library of tools, templates, and educational content.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-16">Why Choose Ignitia</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 rounded-xl bg-card border border-border">
              <Shield className="h-16 w-16 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-semibold mb-4">Trusted Platform</h3>
              <p className="text-muted-foreground">
                Verified programs and opportunities vetted by our expert team to ensure quality and legitimacy.
              </p>
            </div>
            <div className="p-8 rounded-xl bg-card border border-border">
              <Target className="h-16 w-16 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-semibold mb-4">Perfect Matching</h3>
              <p className="text-muted-foreground">
                Advanced algorithms and human expertise combine to find opportunities that align with your goals.
              </p>
            </div>
            <div className="p-8 rounded-xl bg-card border border-border">
              <Users2 className="h-16 w-16 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-semibold mb-4">Community Support</h3>
              <p className="text-muted-foreground">
                Join thousands of entrepreneurs who support each other through challenges and celebrate successes.
              </p>
            </div>
            <div className="p-8 rounded-xl bg-card border border-border">
              <Sparkles className="h-16 w-16 text-primary mx-auto mb-6" />
              <h3 className="text-2xl font-semibold mb-4">Proven Results</h3>
              <p className="text-muted-foreground">
                Track record of successful startups that have grown through our platform and partner programs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-2">
              <h3 className="text-2xl font-bold mb-4">Ignitia</h3>
              <p className="text-muted-foreground mb-6 max-w-md">
                Connecting ambitious entrepreneurs with transformative opportunities to build the future.
              </p>
              <div className="flex space-x-4">
                <Button size="sm" className="bg-gradient-primary">
                  Get Started
                </Button>
                <Button size="sm" variant="outline">
                  Learn More
                </Button>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="/startup-programs" className="hover:text-primary transition-colors">Programs</a></li>
                <li><a href="/resources" className="hover:text-primary transition-colors">Resources</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-muted-foreground">
                  <Mail className="h-5 w-5 text-primary" />
                  <span>hello@ignitia.com</span>
                </div>
                <div className="flex items-center space-x-3 text-muted-foreground">
                  <Phone className="h-5 w-5 text-primary" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-3 text-muted-foreground">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span>San Francisco, CA</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 Ignitia. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TableOneLayout;