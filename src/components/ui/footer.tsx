import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin } from "lucide-react";
const Footer = () => {
  return (
    <footer className="w-full bg-background/95">
      <div className="w-full max-w-screen-sm md:max-w-screen-lg mx-auto px-4 pt-8 pb-[max(3rem,env(safe-area-inset-bottom))] space-y-8 md:space-y-10">
        {/* Brand + CTAs */}
        <section className="text-center md:text-left">
          <h3 className="text-2xl font-semibold tracking-tight">Ignitia</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground mx-auto md:mx-0 max-w-prose">
            Connecting ambitious entrepreneurs with transformative opportunities.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 md:inline-grid md:grid-cols-2 md:auto-cols-max">
            <Button className="w-full md:w-auto h-10 rounded-xl bg-gradient-primary hover:shadow-glow">
              Get Started
            </Button>
            <Button variant="outline" className="w-full md:w-auto h-10 rounded-xl">
              Learn More
            </Button>
          </div>
        </section>

        {/* Newsletter */}
        <section className="text-center md:text-left">
          <h4 className="text-lg font-semibold tracking-tight">Newsletter</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground mx-auto md:mx-0 max-w-prose">
            Stay updated with the latest startup opportunities and resources.
          </p>
          <form className="mt-3 grid grid-cols-1 gap-2 md:flex md:items-center md:gap-2">
            <Input 
              type="email" 
              required 
              autoComplete="email" 
              placeholder="Enter your email" 
              className="h-10 rounded-xl md:flex-1" 
            />
            <Button 
              type="submit" 
              className="h-10 rounded-xl w-full md:w-32 bg-gradient-primary hover:shadow-glow"
            >
              Subscribe
            </Button>
          </form>
        </section>

        {/* Grid on desktop */}
        <div className="grid md:grid-cols-2 md:gap-10 space-y-8 md:space-y-0">
          {/* Quick Links */}
          <section className="text-center md:text-left">
            <h4 className="text-lg font-semibold tracking-tight">Quick Links</h4>
            <nav className="mt-3 space-y-2 text-sm">
              <div>
                <a 
                  href="/programs" 
                  className="inline-flex items-center justify-center md:justify-start h-9 text-muted-foreground hover:text-primary transition-colors"
                >
                  Programs
                </a>
              </div>
              <div>
                <a 
                  href="/resources" 
                  className="inline-flex items-center justify-center md:justify-start h-9 text-muted-foreground hover:text-primary transition-colors"
                >
                  Resources
                </a>
              </div>
              <div>
                <a 
                  href="/about" 
                  className="inline-flex items-center justify-center md:justify-start h-9 text-muted-foreground hover:text-primary transition-colors"
                >
                  About Us
                </a>
              </div>
              <div>
                <a 
                  href="/contact" 
                  className="inline-flex items-center justify-center md:justify-start h-9 text-muted-foreground hover:text-primary transition-colors"
                >
                  FAQ
                </a>
              </div>
            </nav>
          </section>

          {/* Contact Info */}
          <section className="text-center md:text-left">
            <h4 className="text-lg font-semibold tracking-tight">Contact Info</h4>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>hello@ignitia.com</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </section>
        </div>

        {/* Bottom line */}
        <div className="mt-10 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          <p>&copy; 2024 Ignitia. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;