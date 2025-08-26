import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Brand and Description */}
          <div className="text-center lg:text-left">
            <h3 className="text-2xl font-bold mb-2">Ignitia</h3>
            <p className="text-muted-foreground max-w-md">
              Connecting ambitious entrepreneurs with transformative opportunities to build the future.
            </p>
          </div>

          {/* Quick Links and Contact */}
          <div className="flex flex-col sm:flex-row gap-8 lg:gap-12">
            {/* Quick Links */}
            <div className="text-center lg:text-left">
              <h4 className="text-lg font-semibold mb-3">Quick Links</h4>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-muted-foreground">
                <a href="/startup-programs" className="hover:text-primary transition-colors">Programs</a>
                <a href="/resources" className="hover:text-primary transition-colors">Resources</a>
                <a href="#about" className="hover:text-primary transition-colors">About Us</a>
                <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
              </div>
            </div>

            {/* Contact Info */}
            <div className="text-center lg:text-left">
              <h4 className="text-lg font-semibold mb-3">Contact Info</h4>
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 text-muted-foreground">
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <Mail className="h-4 w-4 text-primary" />
                  <span className="text-sm">hello@ignitia.com</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <Phone className="h-4 w-4 text-primary" />
                  <span className="text-sm">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center justify-center sm:justify-start space-x-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="text-sm">San Francisco, CA</span>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="text-center lg:text-left">
            <h4 className="text-lg font-semibold mb-3">Newsletter</h4>
            <p className="text-muted-foreground mb-3 text-sm">
              Stay updated with latest opportunities
            </p>
            <div className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto lg:mx-0">
              <Input 
                type="email" 
                placeholder="Enter your email"
                className="bg-background"
              />
              <Button size="sm" className="bg-gradient-primary whitespace-nowrap">
                Subscribe
              </Button>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button size="sm" className="bg-gradient-primary">
              Get Started
            </Button>
            <Button size="sm" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-4 text-center text-muted-foreground text-sm">
          <p>&copy; 2024 Ignitia. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;