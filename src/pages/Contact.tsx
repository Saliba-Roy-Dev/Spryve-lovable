import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Mail, Phone, Calendar, Loader2 } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { ContactForm } from "@/components/ContactForm";
import { useContactSettings } from "@/hooks/useContactSettings";
import { useLanguage } from "@/contexts/LanguageContext";
import { SEOHead } from "@/components/SEOHead";
import { StructuredData, createWebPageSchema } from "@/components/StructuredData";

const Contact = () => {
  const { t } = useLanguage();
  const { data: settings, isLoading } = useContactSettings();
  const phone = settings?.find(s => s.key === 'phone')?.value || '+961 76 530 993';
  const email = settings?.find(s => s.key === 'email')?.value || 'info@spryve.com';
  const schedulerUrl = settings?.find(s => s.key === 'scheduler_url')?.value || 'https://calendly.com/spryve-info/meet-with-spryve-team';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Contact Us"
        description="Get in touch with the Spryve team. We're here to help you find the right programs, resources, and opportunities for your startup journey."
        path="/contact"
      />
      <StructuredData schemas={[
        createWebPageSchema(
          'Contact Spryve',
          'Get in touch with the Spryve team.',
          '/contact',
          'ContactPage',
          [{ name: 'Home', path: '/' }, { name: 'Contact' }]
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
              <Mail className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{t("contact.badge")}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent leading-[1.1] md:leading-[1.08] tracking-tight pb-2">
              {t("contact.title")}
            </h1>
            
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("contact.subtitle")}
            </p>
          </div>

          {/* Contact Form */}
          <ContactForm />

          {/* Alternative Contact Information */}
          <div className="mt-16 text-center">
            <h2 className="text-xl font-semibold mb-6">{t("contact.alternativeMethods")}</h2>
            <div className="space-y-4 max-w-xl mx-auto">
              <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
                <Mail className="h-5 w-5 text-primary" />
                <a href={`mailto:${email}`} className="text-lg font-medium hover:text-primary transition-colors">
                  {email}
                </a>
              </div>

              <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
                <Phone className="h-5 w-5 text-primary" />
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="text-lg font-medium hover:text-primary transition-colors">
                  {phone}
                </a>
              </div>

              <Button size="lg" asChild className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-200">
                <a href={schedulerUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {t("home.bookACall")}
                </a>
              </Button>
            </div>
          </div>

          <div className="text-center pt-8">
            <Button variant="outline" asChild>
              <Link to="/">{t("common.backToHome")}</Link>
            </Button>
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default Contact;
