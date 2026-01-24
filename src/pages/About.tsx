import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Users, Rocket } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEOHead } from "@/components/SEOHead";
import { StructuredData, createWebPageSchema } from "@/components/StructuredData";

const About = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="About Us"
        description="Learn about Spryve's mission to connect founders worldwide with startup programs, resources, and opportunities to build faster and scale smarter."
        path="/about"
      />
      <StructuredData schemas={[
        createWebPageSchema(
          'About Spryve',
          'Learn about Spryve\'s mission to connect founders worldwide.',
          '/about',
          'AboutPage',
          [{ name: 'Home', path: '/' }, { name: 'About' }]
        )
      ]} />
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
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 bg-popover">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{t("about.badge")}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent leading-[1.1] md:leading-[1.08] tracking-tight pb-2">
              {t("about.heroTitle")}
            </h1>
            
            <p className="text-muted-foreground max-w-2xl mx-auto text-justify text-xl">
              {t("about.heroSubtitle")}
            </p>
          </div>

          {/* Main Content */}
          <div className="space-y-12">
            {/* Mission Section */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-semibold">{t("about.whyTitle")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed text-justify">
                  {t("about.whyDescription")}
                </p>
              </div>
              <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">500+</div>
                  <div className="text-muted-foreground">{t("about.resourcesStat")}</div>
                </div>
              </div>
            </div>

            {/* How We Work Section */}
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="order-2 md:order-1">
                <div className="bg-card/50 backdrop-blur-sm rounded-2xl p-8 border border-border">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">200+</div>
                    <div className="text-muted-foreground">{t("about.programsStat")}</div>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2">
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-semibold">{t("about.howTitle")}</h2>
                </div>
                <p className="text-muted-foreground leading-relaxed text-justify">
                  {t("about.howDescription")}
                </p>
              </div>
            </div>

            {/* Vision Section */}
            <div className="text-center bg-card/30 backdrop-blur-sm rounded-2xl p-12 border border-border">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Rocket className="h-5 w-5 text-primary" />
                <h2 className="text-2xl font-semibold">{t("about.visionTitle")}</h2>
              </div>
              <p className="text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8 text-justify">
                {t("about.visionDescription")}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild className="bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-300">
                  <Link to="/auth?tab=signup">
                    {t("about.ctaJoin")}
                    <ArrowRight className="ms-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/programs">{t("about.ctaExplore")}</Link>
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
