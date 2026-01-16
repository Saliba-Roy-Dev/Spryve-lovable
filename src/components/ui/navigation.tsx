import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, User, Shield, LogOut, Database } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "@/components/ui/nav-link";
import spryveLogo from "@/assets/spryve-logo.png";

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const {
    user,
    signOut,
    profile,
    userRole
  } = useAuth();
  const { isAdmin } = useIsAdmin();
  const location = useLocation();

  // Scroll detection for header shadow and progress bar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      
      // Calculate scroll progress
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
      setScrollProgress(Math.min(100, Math.max(0, progress)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Check initial state
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Body scroll lock when menu is open
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = originalOverflow;
    }
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMenuOpen]);

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isMenuOpen]);

  const handleSignOut = async () => {
    await signOut();
    setIsMenuOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav 
      id="site-header" 
      className={`fixed top-0 w-full z-50 transition-shadow duration-300 ${
        isScrolled 
          ? 'shadow-lg shadow-black/[0.08] dark:shadow-black/30' 
          : ''
      }`}
    >
      {/* Header container - light mode: white bg, dark mode: dark translucent bg */}
      <div className={`h-20 backdrop-blur-xl border-b relative overflow-hidden transition-all duration-300 ${
        isScrolled 
          ? 'bg-white dark:bg-[rgba(11,18,32,0.98)] border-border/80 dark:border-white/15' 
          : 'bg-white/95 dark:bg-[rgba(11,18,32,0.92)] border-border dark:border-white/10'
      }`}>
        {/* Scroll progress bar */}
        <div 
          className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-primary to-accent transition-all duration-75"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />
        {/* Subtle gradient glow effect - only in dark mode */}
        <div className="absolute inset-0 pointer-events-none hidden dark:block">
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[100px] bg-primary/5 blur-3xl rounded-full" />
          <div className="absolute -top-10 left-1/3 w-[300px] h-[60px] bg-accent/5 blur-2xl rounded-full" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full py-4 relative z-10">
        <div className="flex justify-between items-center h-full">
          {/* Logo and Separator */}
          <div className="flex items-center">
            <Link to="/" className="cursor-pointer flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-lg overflow-hidden bg-[#0B1220] flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <img 
                  src={spryveLogo} 
                  alt="Spryve" 
                  className="h-8 w-8 object-cover"
                />
              </div>
              <h1 className="text-2xl font-semibold text-foreground group-hover:opacity-80 transition-opacity">
                Spryve
              </h1>
            </Link>
            <Separator orientation="vertical" className="h-6 mx-4 bg-border dark:bg-white/20" />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center">
            <div className="flex items-center space-x-6">
              <div className="relative group">
                <div className="flex items-center">
                  <NavLink 
                    href="/programs" 
                    label="Launch Paths"
                    activeMatch={/^\/programs/}
                  />
                  <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'programs' : null)}>
                    <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors" aria-label="Open launch paths submenu">
                      <ChevronDown className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-card border border-border shadow-lg z-50">
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/programs?category=competition" className="w-full">Competition</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/programs?category=incubator" className="w-full">Incubator</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/programs?category=accelerator" className="w-full">Accelerator</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="relative group">
                <div className="flex items-center">
                  <NavLink 
                    href="/resources" 
                    label="Build Library"
                    activeMatch={/^\/resources/}
                  />
                  <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'resources' : null)}>
                    <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors" aria-label="Open build library submenu">
                      <ChevronDown className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-card border border-border shadow-lg z-50">
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/resources?type=business-tools" className="w-full">Business Tools</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/resources?type=ai-tools" className="w-full">AI Tools</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="hover:bg-accent/20">
                        <Link to="/resources?type=podcasts" className="w-full">Podcasts</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <NavLink href="/subscription" label="Spryve Pro" />
              <NavLink href="/newsletter" label="Newsletter" />
              <NavLink href="/about" label="About" />
              <NavLink href="/contact" label="Contact" />
            </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {user ? (
              <>
                {isAdmin && (
                  <>
                    <Button 
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 text-foreground border-border hover:bg-accent/10"
                    >
                      <Link to="/admin">
                        <Shield className="h-4 w-4" />
                        Admin
                      </Link>
                    </Button>
                    <Button 
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 text-foreground border-border hover:bg-accent/10"
                    >
                      <Link to="/admin/payment-settings">
                        <Database className="h-4 w-4" />
                        Settings
                      </Link>
                    </Button>
                  </>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 text-foreground border-border hover:bg-accent/10"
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
                  <DropdownMenuContent align="end" className="w-56 bg-card border border-border z-[100]">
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
              </>
            ) : location.pathname !== '/auth' ? (
              <>
                <Button variant="ghost" asChild className="text-foreground hover:text-primary hover:bg-accent/10">
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button className="bg-gradient-primary hover:shadow-glow cta-glow transition-all duration-300 text-white" asChild>
                  <Link to="/auth?tab=signup">Get Started</Link>
                </Button>
              </>
            ) : null}
          </div>

          {/* Mobile menu button and auth */}
          <div className="md:hidden flex items-center gap-2 relative z-[60]">
            {!user && location.pathname !== '/auth' && (
              <>
                <Button variant="ghost" size="sm" asChild className="text-foreground hover:text-primary hover:bg-accent/10">
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button size="sm" className="bg-gradient-primary hover:shadow-glow text-white" asChild>
                  <Link to="/auth?tab=signup">Sign Up</Link>
                </Button>
              </>
            )}
            {/* Hamburger menu button - high visibility for both light and dark modes */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative z-[60] flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-foreground/[0.06] border border-border text-foreground hover:bg-foreground/[0.12] active:bg-foreground/[0.18] transition-colors"
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" strokeWidth={2.5} stroke="currentColor" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2.5} stroke="currentColor" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Full-Screen Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <div className="fixed inset-0 z-[110] w-screen h-screen md:hidden">
              {/* Backdrop */}
              <motion.button
                aria-hidden="true"
                className="absolute inset-0 bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={closeMenu}
              />
              
              {/* Full-Screen Sliding Panel */}
              <motion.aside
                role="dialog"
                aria-modal="true"
                aria-label="Main menu"
                className="relative h-full w-full bg-background text-foreground shadow-2xl overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
                initial={{ x: "100%" }}
                animate={{ 
                  x: 0,
                  transition: { 
                    type: "tween", 
                    duration: 0.28, 
                    ease: [0.22, 0.61, 0.36, 1] 
                  }
                }}
                exit={{ 
                  x: "100%",
                  transition: { duration: 0.22 } 
                }}
              >
                {/* Header with close button */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                  <Link to="/" onClick={closeMenu}>
                    <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                      Spryve
                    </h1>
                  </Link>
                  <button
                    onClick={closeMenu}
                    className="h-11 w-11 grid place-items-center rounded-xl hover:bg-accent/20 focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Menu content */}
                <nav className="px-4 py-4">
                  <div className="space-y-3 text-lg">
                    {/* Launch Paths Section */}
                    <div className="space-y-2">
                      <NavLink 
                        href="/programs"
                        label="Launch Paths"
                        activeMatch={/^\/programs/}
                        onClick={closeMenu}
                        className="block py-2"
                      />
                      <div className="ml-4 space-y-1">
                        <Link 
                          to="/programs?category=competition" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          Competition
                        </Link>
                        <Link 
                          to="/programs?category=incubator" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          Incubator
                        </Link>
                        <Link 
                          to="/programs?category=accelerator" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          Accelerator
                        </Link>
                      </div>
                    </div>

                    <Separator className="my-2" />

                    {/* Build Library Section */}
                    <div className="space-y-2">
                      <NavLink 
                        href="/resources"
                        label="Build Library"
                        activeMatch={/^\/resources/}
                        onClick={closeMenu}
                        className="block py-2"
                      />
                      <div className="ml-4 space-y-1">
                        <Link 
                          to="/resources?type=business-tools" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          Business Tools
                        </Link>
                        <Link 
                          to="/resources?type=ai-tools" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          AI Tools
                        </Link>
                        <Link 
                          to="/resources?type=podcasts" 
                          onClick={closeMenu}
                          className="block py-2 text-base text-muted-foreground hover:text-primary transition-colors"
                        >
                          Podcasts
                        </Link>
                      </div>
                    </div>

                    <Separator className="my-2" />

                    {/* Other Links */}
                    <NavLink 
                      href="/subscription"
                      label="Spryve Pro"
                      onClick={closeMenu}
                      className="block py-2"
                    />
                    
                    <Separator className="my-2" />
                    
                    <NavLink 
                      href="/newsletter"
                      label="Newsletter"
                      onClick={closeMenu}
                      className="block py-2"
                    />
                    
                    <Separator className="my-2" />
                    <NavLink 
                      href="/about"
                      label="About"
                      onClick={closeMenu}
                      className="block py-2"
                    />
                    
                    <Separator className="my-2" />
                    
                    <NavLink 
                      href="/contact"
                      label="Contact"
                      onClick={closeMenu}
                      className="block py-2"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 space-y-3 border-t border-border pt-4">
                    <div className="flex justify-center pb-2">
                      <ThemeToggle />
                    </div>
                    
                    {user ? (
                      <>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-base h-12"
                          asChild
                        >
                          <Link to="/dashboard" onClick={closeMenu}>
                            <Database className="h-4 w-4 mr-2" />
                            Dashboard
                          </Link>
                        </Button>
                        
                        {isAdmin && (
                          <>
                            <Button 
                              variant="outline" 
                              className="w-full justify-start text-base h-12"
                              asChild
                            >
                              <Link to="/admin" onClick={closeMenu}>
                                <Shield className="h-4 w-4 mr-2" />
                                Admin Panel
                              </Link>
                            </Button>
                            <Button 
                              variant="outline" 
                              className="w-full justify-start text-base h-12"
                              asChild
                            >
                              <Link to="/admin/payment-settings" onClick={closeMenu}>
                                <Database className="h-4 w-4 mr-2" />
                                Settings
                              </Link>
                            </Button>
                          </>
                        )}
                        
                        <Button 
                          variant="destructive" 
                          className="w-full justify-start text-base h-12"
                          onClick={() => {
                            handleSignOut();
                            closeMenu();
                          }}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button 
                          variant="outline" 
                          className="w-full text-base h-12"
                          asChild
                        >
                          <Link to="/auth" onClick={closeMenu}>
                            Sign In
                          </Link>
                        </Button>
                        <Button 
                          className="w-full text-base h-12 bg-gradient-primary hover:shadow-glow"
                          asChild
                        >
                          <Link to="/auth?tab=signup" onClick={closeMenu}>
                            Get Started
                          </Link>
                        </Button>
                      </>
                    )}
                  </div>
                </nav>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
        </div>
      </div>
      {/* Bottom gradient divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div 
          className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent shadow-[0_0_16px_rgba(34,211,238,0.08)]"
          aria-hidden="true"
        />
      </div>
    </nav>
  );
};

export default Navigation;
