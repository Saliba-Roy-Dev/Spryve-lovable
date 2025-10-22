import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronDown, User, Shield, LogOut, Database } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const {
    user,
    signOut,
    profile,
    userRole
  } = useAuth();
  const { isAdmin } = useIsAdmin();
  const location = useLocation();
  const handleSignOut = async () => {
    await signOut();
  };
  return <nav className="fixed top-0 w-full h-16 md:h-20 bg-surface/80 backdrop-blur-lg border-b border-border z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full">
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
                    <Link to="/programs" className="text-muted-foreground hover:text-primary transition-colors">
                      Startup Programs
                    </Link>
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'programs' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/programs?category=competition" className="w-full">Competition</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/programs?category=incubator" className="w-full">Incubator</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/programs?category=accelerator" className="w-full">Accelerator</Link>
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
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'resources' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-background border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources?type=business-tools" className="w-full">Business Tools</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources?type=ai-tools" className="w-full">AI Tools</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent">
                          <Link to="/resources?type=podcasts" className="w-full">Podcasts</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <Link to="/subscription" className="text-muted-foreground hover:text-primary transition-colors">
                  Subscription
                </Link>
                <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </Link>
                <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {user ? <>
                {isAdmin && (
                  <Button 
                    asChild
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Link to="/admin">
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <User className="h-4 w-4" />
                      <span className="max-w-24 truncate">
                        {profile?.full_name || user.email?.split('@')[0]}
                      </span>
                      <Badge 
                        variant={isAdmin ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {userRole}
                      </Badge>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 bg-background border border-border z-[100]">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{profile?.full_name || 'User'}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/dashboard" className="flex items-center gap-2 cursor-pointer">
                        <Database className="h-4 w-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </> : location.pathname !== '/auth' ? <>
                <Button variant="ghost" asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button className="bg-gradient-primary hover:shadow-glow transition-all duration-300" asChild>
                  <Link to="/auth?tab=signup">Get Started For Free
              </Link>
                </Button>
              </> : null}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button variant="ghost" size="sm" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-4">
              <div className="text-muted-foreground">
                <Link to="/programs" className="font-medium hover:text-primary transition-colors">Startup Programs</Link>
                <div className="ml-4 mt-2 space-y-2">
                  <Link to="/programs?category=competition" className="block text-muted-foreground hover:text-primary transition-colors">
                    Competition
                  </Link>
                  <Link to="/programs?category=incubator" className="block text-muted-foreground hover:text-primary transition-colors">
                    Incubator
                  </Link>
                  <Link to="/programs?category=accelerator" className="block text-muted-foreground hover:text-primary transition-colors">
                    Accelerator
                  </Link>
                </div>
              </div>
              <div className="text-muted-foreground">
                <Link to="/resources" className="font-medium hover:text-primary transition-colors">Resources</Link>
                <div className="ml-4 mt-2 space-y-2">
                  <Link to="/resources?type=business-tools" className="block text-muted-foreground hover:text-primary transition-colors">
                    Business Tools
                  </Link>
                  <Link to="/resources?type=ai-tools" className="block text-muted-foreground hover:text-primary transition-colors">
                    AI Tools
                  </Link>
                  <Link to="/resources?type=podcasts" className="block text-muted-foreground hover:text-primary transition-colors">
                    Podcasts
                  </Link>
                </div>
              </div>
              <Link to="/subscription" className="text-muted-foreground hover:text-primary transition-colors">
                Subscription
              </Link>
              <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">
                About Us
              </Link>
              <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">
                Contact Us
              </Link>
              <div className="flex flex-col space-y-2 pt-4">
                <div className="flex justify-center pb-2">
                  <ThemeToggle />
                </div>
                {user ? <>
                    <Button variant="ghost" asChild>
                      <Link to="/dashboard">Dashboard</Link>
                    </Button>
                    {isAdmin && (
                      <Button variant="outline" asChild>
                        <Link to="/admin">Admin Panel</Link>
                      </Button>
                    )}
                    <Button variant="outline" onClick={handleSignOut} className="hover:bg-destructive hover:text-destructive-foreground transition-colors">
                      Sign Out
                    </Button>
                  </> : location.pathname !== '/auth' ? <>
                    <Button variant="ghost" asChild>
                      <Link to="/auth">Sign In</Link>
                    </Button>
                    <Button className="bg-gradient-primary" asChild>
                      <Link to="/auth?tab=signup">Get Started</Link>
                    </Button>
                  </> : null}
              </div>
            </div>
          </div>}
      </div>
    </nav>;
};
export default Navigation;