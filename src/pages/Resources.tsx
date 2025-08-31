import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, Mic, FileText, Lightbulb } from "lucide-react";

const Resources = () => {
  useEffect(() => {
    document.title = "Resources - Ignitia";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Explore AI tools, podcasts, guides and more resources to help your startup succeed.');
    }
  }, []);

  const resources = [
    {
      title: "AI Tools",
      description: "Discover cutting-edge AI tools to automate and enhance your startup operations.",
      icon: Bot,
      link: "#ai-tools",
      color: "primary"
    },
    {
      title: "Podcasts",
      description: "Listen to inspiring stories and expert advice from successful entrepreneurs.",
      icon: Mic,
      link: "#podcasts", 
      color: "secondary"
    },
    {
      title: "Guides & Tutorials",
      description: "Step-by-step guides to help you navigate the startup journey.",
      icon: FileText,
      link: "#guides",
      color: "accent"
    },
    {
      title: "Best Practices",
      description: "Learn from industry experts and avoid common pitfalls.",
      icon: Lightbulb,
      link: "#best-practices",
      color: "primary"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-8 bg-gradient-primary bg-clip-text text-transparent">
            Resources Hub
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Everything you need to build, grow, and scale your startup. From AI tools to expert insights.
          </p>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8">
            {resources.map((resource, index) => (
              <div key={index} className="group p-8 rounded-2xl bg-card/50 border border-border/50 hover:shadow-lg transition-all duration-300 hover:scale-105">
                <div className={`w-16 h-16 mb-6 rounded-full bg-${resource.color}/10 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <resource.icon className={`h-8 w-8 text-${resource.color}`} />
                </div>
                <h3 className="text-2xl font-semibold mb-4">{resource.title}</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {resource.description}
                </p>
                <Button 
                  variant="outline" 
                  className="group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                  onClick={() => window.location.href = resource.link}
                >
                  Explore
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Resources */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-16">
            Featured This Week
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl bg-card border border-border">
              <h4 className="font-semibold mb-2">AI Startup Toolkit</h4>
              <p className="text-sm text-muted-foreground">Complete guide to using AI in your startup</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border">
              <h4 className="font-semibold mb-2">Founder Stories Podcast</h4>
              <p className="text-sm text-muted-foreground">Weekly interviews with successful entrepreneurs</p>
            </div>
            <div className="p-6 rounded-xl bg-card border border-border">
              <h4 className="font-semibold mb-2">Pitch Deck Template</h4>
              <p className="text-sm text-muted-foreground">Professional templates that get funded</p>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Resources;