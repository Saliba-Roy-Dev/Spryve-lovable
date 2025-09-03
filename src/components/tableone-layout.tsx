import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users2, Heart, Lightbulb, Shield, Award, Rocket, Globe, Mail, Phone, MapPin, Plug, TrendingUp, Zap } from "lucide-react";
const TableOneLayout = () => {
  return <div className="min-h-screen bg-background">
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
            <Button size="lg" className="h-14 px-8 text-lg bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
              <Link to="/startup-programs">
                Explore Resources
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg" onClick={() => {
            document.getElementById('what-we-offer')?.scrollIntoView({
              behavior: 'smooth'
            });
          }}>
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      


      {/* Short Description | Values Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Your Startup Journey Ignites Here</h2>
              <p className="text-lg text-muted-foreground leading-relaxed text-justify">
                Ignitia bridges the gap between ambitious entrepreneurs and transformative opportunities. 
                We believe every great idea deserves the right platform to flourish and grow into something extraordinary.
              </p>
            </div>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Plug className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Connectivity</h3>
                  <p className="text-muted-foreground">Linking ideas with tailored services that matter</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-primary" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Up-Skilling</h3>
                  <p className="text-muted-foreground">Sharpening entrepreneurial talent for lasting growth</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Zap className="h-6 w-6 text-accent" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Empowering</h3>
                  <p className="text-muted-foreground">Converting access and skills into thriving ventures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Watch Our Story</h2>
            <p className="text-lg text-muted-foreground">
              Discover how we're transforming the startup ecosystem
            </p>
          </div>
          <div className="aspect-video w-full rounded-lg shadow-lg overflow-hidden bg-muted/20">
            <video 
              controls 
              className="w-full h-full object-cover"
              poster="/placeholder.svg"
              aria-label="Company introduction video"
            >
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
              <p className="text-lg text-muted-foreground leading-relaxed mb-6 text-justify">
                To democratize access to entrepreneurial opportunities and create a world where every innovative 
                idea has the chance to make a meaningful impact.
              </p>
              <p className="text-muted-foreground leading-relaxed text-justify">
                We envision a future where geographical boundaries don't limit potential, where diversity drives 
                innovation, and where the next breakthrough solution can come from anywhere, supported by the 
                right ecosystem of resources and relationships.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section id="what-we-offer" className="py-20 px-4 sm:px-6 lg:px-8">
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
              <p className="text-muted-foreground text-justify">Early-stage support with mentorship, resources, and seed funding opportunities.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Rocket className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Accelerators</h3>
              <p className="text-muted-foreground text-justify">Intensive programs designed to rapidly scale your startup with expert guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Award className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Competitions</h3>
              <p className="text-muted-foreground text-justify">Showcase your innovation and compete for prizes, funding, and recognition.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Users2 className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Mentorship</h3>
              <p className="text-muted-foreground text-justify">Connect with experienced entrepreneurs and industry leaders for personalized guidance.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Globe className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Networking Events</h3>
              <p className="text-muted-foreground text-justify">Access exclusive events to build valuable connections and partnerships.</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition-all duration-300">
              <Lightbulb className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Resources Hub</h3>
              <p className="text-muted-foreground text-justify">Comprehensive library of tools, templates, and educational content.</p>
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

    </div>;
};
export default TableOneLayout;