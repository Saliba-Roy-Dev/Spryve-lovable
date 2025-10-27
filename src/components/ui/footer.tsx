import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin, ArrowRight, BookOpen, Layers, Info, HelpCircle, Shield, FileText, Cookie } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { goLearnMore } from "@/lib/learn-more";

const Footer = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <footer className="bg-surface border-t border-border">
      <div className="w-full max-w-screen-sm mx-auto px-4 pt-8 pb-[max(3rem,env(safe-area-inset-bottom))] space-y-8 md:max-w-6xl md:px-6 lg:px-8 md:py-12 md:space-y-0">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">Ignitia</h3>
            <p className="text-muted-foreground mb-6 text-sm leading-relaxed mx-auto max-w-prose">
              Connecting ambitious entrepreneurs with transformative opportunities.
            </p>
            <div className="grid grid-cols-1 gap-3 md:flex md:flex-col md:space-y-2 md:gap-0">
              {!user && (
                <Button className="w-full h-10 rounded-xl bg-gradient-primary hover:shadow-glow" asChild>
                  <Link to="/auth">Get Started</Link>
                </Button>
              )}
              <Button 
                variant={user ? "default" : "outline"}
                className={user ? "w-full h-10 rounded-xl bg-gradient-primary hover:shadow-glow" : "w-full h-10 rounded-xl"}
                asChild
              >
                <Link to="/about">About Us</Link>
              </Button>
            </div>
          </div>
          <div className="text-center">
            <h4 className="text-lg font-semibold mb-4">Newsletter</h4>
            <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
              Stay updated with the latest startup opportunities and resources.
            </p>
            <div className="grid grid-cols-1 gap-2 md:flex md:flex-col md:space-y-2 md:gap-0">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                autoComplete="email"
                className="h-10 rounded-xl bg-background" 
              />
              <Button size="sm" className="h-10 rounded-xl bg-gradient-primary hover:shadow-glow md:w-auto">
                Subscribe
              </Button>
            </div>
          </div>
          <div className="text-center">
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <nav className="grid grid-cols-1 md:grid-cols-2 gap-y-1.5 gap-x-6">
              <a href="/programs" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Layers className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Programs
              </a>
              <a href="/resources" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <BookOpen className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Resources
              </a>
              <a href="/about" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Info className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> About Us
              </a>
              <a href="#" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <HelpCircle className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> FAQ
              </a>
              <a href="/terms-and-conditions" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <FileText className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Terms & Conditions
              </a>
              <a href="/privacy-policy" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Shield className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Privacy Policy
              </a>
              <a href="/cookie-policy" className="group flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                <Cookie className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Cookie Policy
              </a>
              <button
                onClick={() => import("@/components/legal/CookieSettingsModal").then(m => m.openCookieSettings())}
                className="group flex items-center gap-2 text-left text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors" /> Cookie Settings
              </button>
            </nav>
          </div>
          <div className="text-center">
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a href="mailto:info@ignitiaglobal.com" className="hover:text-primary transition-colors">
                  info@ignitiaglobal.com
                </a>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                <span>Beirut, Lebanon</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-border/40 mt-8 pt-6 text-center text-xs text-muted-foreground md:mt-12 md:pt-8">
          <p>&copy; 2024 Ignitia. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;