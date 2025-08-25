import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  return (
    <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-lg border-b border-border z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Separator */}
          <div className="flex items-center">
            <a href="/" className="cursor-pointer">
              <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                Ignitia
              </h1>
            </a>
            <Separator orientation="vertical" className="h-6 mx-4" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center">
              <div className="flex items-center space-x-8">
                <div className="relative group">
                  <div className="flex items-center">
                    <a href="/startup-programs" className="text-muted-foreground hover:text-primary transition-colors">
                      Startup Programs
                    </a>
                    <DropdownMenu onOpenChange={(open) => setActiveDropdown(open ? 'startup' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/startup-programs#competitions" className="w-full">Competitions</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/startup-programs#incubators" className="w-full">Incubators</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/startup-programs#accelerators" className="w-full">Accelerators</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/startup-programs#grants" className="w-full">Grants</a>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="relative group">
                  <div className="flex items-center">
                    <a href="/resources" className="text-muted-foreground hover:text-primary transition-colors">
                      Resources
                    </a>
                    <DropdownMenu onOpenChange={(open) => setActiveDropdown(open ? 'resources' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/resources#ai-tools" className="w-full">AI Tools</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/resources#podcasts" className="w-full">Podcasts</a>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <a href="/resources#guides" className="w-full">Guides</a>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <a href="#newsletter" className="text-muted-foreground hover:text-primary transition-colors">
                  Newsletter
                </a>
                <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </a>
                <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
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
              <div className="text-muted-foreground">
                <a href="/startup-programs" className="font-medium hover:text-primary transition-colors">Startup Programs</a>
                <div className="ml-4 mt-2 space-y-2">
                  <a href="/startup-programs#competitions" className="block text-muted-foreground hover:text-primary transition-colors">
                    Competitions
                  </a>
                  <a href="/startup-programs#incubators" className="block text-muted-foreground hover:text-primary transition-colors">
                    Incubators
                  </a>
                  <a href="/startup-programs#accelerators" className="block text-muted-foreground hover:text-primary transition-colors">
                    Accelerators
                  </a>
                  <a href="/startup-programs#grants" className="block text-muted-foreground hover:text-primary transition-colors">
                    Grants
                  </a>
                </div>
              </div>
              <div className="text-muted-foreground">
                <a href="/resources" className="font-medium hover:text-primary transition-colors">Resources</a>
                <div className="ml-4 mt-2 space-y-2">
                  <a href="/resources#ai-tools" className="block text-muted-foreground hover:text-primary transition-colors">
                    AI Tools
                  </a>
                  <a href="/resources#podcasts" className="block text-muted-foreground hover:text-primary transition-colors">
                    Podcasts
                  </a>
                  <a href="/resources#guides" className="block text-muted-foreground hover:text-primary transition-colors">
                    Guides
                  </a>
                </div>
              </div>
              <a href="#newsletter" className="text-muted-foreground hover:text-primary transition-colors">
                Newsletter
              </a>
              <a href="#about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </a>
              <a href="#contact" className="text-muted-foreground hover:text-primary transition-colors">
                Contact Us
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