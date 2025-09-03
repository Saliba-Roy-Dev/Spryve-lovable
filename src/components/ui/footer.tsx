import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Phone, MapPin } from "lucide-react";
const Footer = () => {
  return <footer className="bg-card border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4 text-center">Ignitia</h3>
            <p className="text-muted-foreground mb-6 text-center">
              Connecting ambitious entrepreneurs with transformative opportunities.
            </p>
            <div className="flex space-x-4 mx-[22px]">
              <Button size="sm" className="bg-gradient-primary">
                Get Started
              </Button>
              <Button size="sm" variant="outline">
                Learn More
              </Button>
            </div>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4 text-center">Newsletter</h4>
            <p className="text-muted-foreground mb-4 text-center">
              Stay updated with the latest startup opportunities and resources.
            </p>
            <div className="flex flex-col space-y-2">
              <Input type="email" placeholder="Enter your email" className="bg-background mx-0" />
              <Button size="sm" className="bg-gradient-primary">
                Subscribe
              </Button>
            </div>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4 text-center">Quick Links</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li className="mx-[90px]"><a href="/startup-programs" className="hover:text-primary transition-colors">Programs</a></li>
              <li className="mx-[90px]"><a href="/resources" className="hover:text-primary transition-colors">Resources</a></li>
              <li className="mx-[90px]"><a href="#" className="hover:text-primary transition-colors">About Us</a></li>
              <li className="mx-[110px]"><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div className="rounded-none">
            <h4 className="text-lg font-semibold mb-4 text-center">Contact Info</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-muted-foreground">
                <Mail className="h-5 w-5 text-primary" />
                <span className="mx-[4px] text-center">hello@ignitia.com</span>
              </div>
              <div className="flex items-center space-x-3 text-muted-foreground">
                <Phone className="h-5 w-5 text-primary" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3 text-muted-foreground">
                <MapPin className="h-5 w-5 text-primary" />
                <span className="text-center">San Francisco, CA</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
          <p>&copy; 2024 Ignitia. All rights reserved.</p>
        </div>
      </div>
    </footer>;
};
export default Footer;