import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Mail, Phone, Calendar } from "lucide-react";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import StickyOnScroll from "@/components/sticky-on-scroll";
import ContactCallTab from "@/components/contact-call-tab";
import { ContactForm } from "@/components/ContactForm";

const SCHEDULER_URL = import.meta.env.VITE_SCHEDULER_URL;

const Contact = () => {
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
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/50 rounded-full mb-6">
            <Mail className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Contact Ignitia</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent leading-[1.1] md:leading-[1.08] tracking-tight pb-2">
            Contact Us
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Have questions or need support? We'd love to hear from you.
          </p>
        </div>

        {/* Contact Form */}
        <ContactForm />

        {/* Alternative Contact Information */}
        <div className="mt-16 text-center">
          <h2 className="text-xl font-semibold mb-6">Alternative Contact Methods</h2>
          <div className="space-y-4 max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
              <Mail className="h-5 w-5 text-primary" />
              <a 
                href="mailto:info@ignitiaglobal.com"
                className="text-lg font-medium hover:text-primary transition-colors"
              >
                info@ignitiaglobal.com
              </a>
            </div>

            <div className="flex items-center justify-center gap-3 p-4 bg-card/50 backdrop-blur-sm rounded-xl border border-border">
              <Phone className="h-5 w-5 text-primary" />
              <a 
                href="tel:+15551234567"
                className="text-lg font-medium hover:text-primary transition-colors"
              >
                +1 (555) 123-4567
              </a>
            </div>

            <Button
              size="lg"
              asChild
              className="w-full bg-gradient-primary hover:shadow-glow transition-all duration-200"
            >
              <a 
                href={SCHEDULER_URL} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2"
              >
                <Calendar className="h-5 w-5" />
                Book a Call
              </a>
            </Button>
          </div>
        </div>

        <div className="text-center pt-8">
          <Button variant="outline" asChild>
            <Link to="/">Back to Home</Link>
          </Button>
        </div>
      </main>
      </div>
      <Footer />
    </div>
  );
};

export default Contact;