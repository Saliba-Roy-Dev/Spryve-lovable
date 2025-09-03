import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-lg border-b border-border z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Separator */}
          <div className="flex items-center">
            <Link to="/" className="cursor-pointer">
              <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                Ignitia
              </h1>
            </Link>
            <Separator orientation="vertical" className="h-6 mx-4" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center">
              <div className="flex items-center space-x-8">
                <div className="relative group">
                  <div className="flex items-center">
                    <Link to="/startup-programs" className="text-muted-foreground hover:text-primary transition-colors">
                      Startup Programs
                    </Link>
                    <DropdownMenu onOpenChange={(open) => setActiveDropdown(open ? 'startup' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/startup-programs#competitions" className="w-full">Competitions</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/startup-programs#incubators" className="w-full">Incubators</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/startup-programs#accelerators" className="w-full">Accelerators</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="relative group">
                  <div className="flex items-center">
                    <Link to="/resources" className="text-muted-foreground hover:text-primary transition-colors">
                      Resources
                    </Link>
                    <DropdownMenu onOpenChange={(open) => setActiveDropdown(open ? 'resources' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources#ai-tools" className="w-full">AI Tools</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources#podcasts" className="w-full">Podcasts</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources#guides" className="w-full">Guides</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <a 
                  href="/subscription" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Subscription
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
            {user ? (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/items">Dashboard</Link>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleSignOut}
                  className="hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  Sign Out
                </Button>
              </>
            ) : location.pathname !== '/auth' ? (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button className="bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
                  <Link to="/auth?tab=signup">Get Started</Link>
                </Button>
              </>
            ) : null}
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
                <Link to="/startup-programs" className="font-medium hover:text-primary transition-colors">Startup Programs</Link>
                <div className="ml-4 mt-2 space-y-2">
                  <Link to="/startup-programs#competitions" className="block text-muted-foreground hover:text-primary transition-colors">
                    Competitions
                  </Link>
                  <Link to="/startup-programs#incubators" className="block text-muted-foreground hover:text-primary transition-colors">
                    Incubators
                  </Link>
                  <Link to="/startup-programs#accelerators" className="block text-muted-foreground hover:text-primary transition-colors">
                    Accelerators
                  </Link>
                </div>
              </div>
              <div className="text-muted-foreground">
                <Link to="/resources" className="font-medium hover:text-primary transition-colors">Resources</Link>
                <div className="ml-4 mt-2 space-y-2">
                  <Link to="/resources#ai-tools" className="block text-muted-foreground hover:text-primary transition-colors">
                    AI Tools
                  </Link>
                  <Link to="/resources#podcasts" className="block text-muted-foreground hover:text-primary transition-colors">
                    Podcasts
                  </Link>
                  <Link to="/resources#guides" className="block text-muted-foreground hover:text-primary transition-colors">
                    Guides
                  </Link>
                </div>
              </div>
              <a 
                href="/subscription" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                Subscription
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
                {user ? (
                  <>
                    <Button variant="ghost" asChild>
                      <Link to="/items">Dashboard</Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleSignOut}
                      className="hover:bg-destructive hover:text-destructive-foreground transition-colors"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : location.pathname !== '/auth' ? (
                  <>
                    <Button variant="ghost" asChild>
                      <Link to="/auth">Sign In</Link>
                    </Button>
                    <Button className="bg-gradient-primary" asChild>
                      <Link to="/auth?tab=signup">Get Started</Link>
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;