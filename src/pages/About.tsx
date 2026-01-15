import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users, Rocket } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="bg-gradient-subtle pt-16">
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          {/* Contact/Call Tab */}
          <StickyOnScroll offset={8} className="mb-8">
            <div className="px-1">
              <ContactCallTab />
            </div>
          </StickyOnScroll>

          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/20 rounded-full mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">About Spryve</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent leading-[1.1] md:leading-[1.08] tracking-tight pb-2">
              Build Faster. Scale Smarter.
            </h1>
            
            <p className="text-muted-foreground max-w-2xl mx-auto text-justify text-xl">
              We believe every startup deserves the right guidance, funding, resources, and network to turn bold ideas into world-changing companies.
            </p>
          </div>

          {/* Main Content */}
          <div className="space-y-12">
            {/* Mission Section */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-semibold">Why Spryve Exists</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed text-justify">
                  Every great founder deserves a fair chance to grow. Yet too many brilliant ideas fade away, lost in the noise of limited access and scattered opportunities. Spryve exists to change that — to bring every startup closer to the programs, tools, people, and partners that can unlock their next chapter.
                </p>
              </div>
              <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">500+</div>
                  <div className="text-muted-foreground">Curated Resources & Tools</div>
                </div>
              </div>
            </div>

            {/* How We Work Section */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="order-2 md:order-1">
                <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">200+</div>
                    <div className="text-muted-foreground">Launch Paths Available</div>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-semibold">How We Connect</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed text-justify">
                  Spryve creates a seamless platform where startups discover and connect with incubators and accelerators worldwide. Our smart matching system considers industry, stage, location, and goals to ensure perfect partnerships that drive real growth.
                </p>
              </div>
            </div>

            {/* Vision Section */}
            <div className="text-center bg-card/30 backdrop-blur-sm rounded-2xl p-12 border border-border">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Rocket className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">Our Vision</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8 text-justify">
                We envision a world where curiosity sparks action and every entrepreneur can turn ideas into impact. Spryve drives the next wave of innovation by connecting minds, fueling discovery, and empowering a generation of bold creators.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild className="bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-300">
                  <Link to="/auth?tab=signup">
                    Join Spryve Today
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/programs">Explore Launch Paths</Link>
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default About;