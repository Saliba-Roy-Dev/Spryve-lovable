import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-lg border-b border-border z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="cursor-pointer">
              <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                Ignitia
              </h1>
            </a>
          </div>

          {/* Separator and Desktop Navigation */}
          <div className="hidden md:flex items-center">
            <Separator orientation="vertical" className="h-6 mx-4" />
            <div className="flex items-center space-x-8">
              <a href="/startup-programs" className="text-muted-foreground hover:text-primary transition-colors">
                Startup Programs
              </a>
              <a href="#resources" className="text-muted-foreground hover:text-primary transition-colors">
                Resources
              </a>
              <a href="#ai-tools" className="text-muted-foreground hover:text-primary transition-colors">
                AI Tools
              </a>
              <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </a>
              <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </a>
              <a href="#newsletter" className="text-muted-foreground hover:text-primary transition-colors">
                Newsletter
              </a>
            </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            <Button variant="ghost">Sign In</Button>
            <Button className="bg-gradient-primary hover:shadow-glow transition-all duration-300">
              Get Started
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-4">
              <a href="/startup-programs" className="text-muted-foreground hover:text-primary transition-colors">
                Startup Programs
              </a>
              <a href="#resources" className="text-muted-foreground hover:text-primary transition-colors">
                Resources
              </a>
              <a href="#ai-tools" className="text-muted-foreground hover:text-primary transition-colors">
                AI Tools
              </a>
              <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </a>
              <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                Contact
              </a>
              <a href="#newsletter" className="text-muted-foreground hover:text-primary transition-colors">
                Newsletter
              </a>
              <div className="flex flex-col space-y-2 pt-4">
                <div className="flex justify-center pb-2">
                  <ThemeToggle />
                </div>
                <Button variant="ghost">Sign In</Button>
                <Button className="bg-gradient-primary">Get Started</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;