import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, User, Shield, LogOut, Database } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useIsPaid } from "@/hooks/useIsPaid";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { NavLink } from "@/components/ui/nav-link";
import spryveLogo from "@/assets/spryve-logo.png";

const Navigation = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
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
  const { isPaid } = useIsPaid();
  const location = useLocation();
  const navigate = useNavigate();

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
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Close on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
  };

  const closeMenu = () => setMobileOpen(false);

  const handleMobileNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Main Navigation Header */}
      <nav 
        id="site-header" 
        className={`fixed top-0 w-full z-50 transition-shadow duration-300 ${
          isScrolled 
            ? 'shadow-lg shadow-black/[0.08] dark:shadow-black/30' 
            : ''
        }`}
      >
        {/* Header container */}
        <div className={`h-20 backdrop-blur-xl border-b relative transition-all duration-300 ${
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
                  <div 
                    className={`h-8 w-8 rounded-lg overflow-hidden bg-[#0B1220] flex items-center justify-center transition-all duration-200 group-hover:scale-110 ${
                      isPaid ? 'shadow-[0_0_12px_rgba(34,211,238,0.35)]' : ''
                    }`}
                  >
                    <img 
                      src={spryveLogo} 
                      alt="Spryve" 
                      className="h-8 w-8 object-cover"
                    />
                  </div>
                  <h1 
                    className={`text-2xl font-semibold transition-opacity group-hover:opacity-80 ${
                      isPaid 
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#22D3EE] bg-clip-text text-transparent' 
                        : 'text-foreground'
                    }`}
                  >
                    Spryve
                  </h1>
                </Link>
                <Separator orientation="vertical" className="h-6 mx-4 bg-border dark:bg-white/20" />
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center">
                <div className="flex items-center space-x-6 h-10">
                  {/* Launch Paths with dropdown */}
                  <div className="flex items-center h-10">
                    <NavLink 
                      href="/programs" 
                      label="Launch Paths"
                      activeMatch={/^\/programs/}
                    />
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'programs' : null)}>
                      <DropdownMenuTrigger className="flex items-center justify-center h-10 w-5 text-foreground/60 dark:text-white/60 hover:text-primary dark:hover:text-accent transition-colors" aria-label="Open launch paths submenu">
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${activeDropdown === 'programs' ? 'rotate-180' : ''}`} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-card border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent/20 focus:bg-accent/20">
                          <Link to="/programs?category=competition" className="w-full text-foreground">Competition</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent/20 focus:bg-accent/20">
                          <Link to="/programs?category=incubator" className="w-full text-foreground">Incubator</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent/20 focus:bg-accent/20">
                          <Link to="/programs?category=accelerator" className="w-full text-foreground">Accelerator</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {/* Build Library with dropdown */}
                  <div className="flex items-center h-10">
                    <NavLink 
                      href="/resources" 
                      label="Build Library"
                      activeMatch={/^\/resources/}
                    />
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'resources' : null)}>
                      <DropdownMenuTrigger className="flex items-center justify-center h-10 w-5 text-foreground/60 dark:text-white/60 hover:text-primary dark:hover:text-accent transition-colors" aria-label="Open build library submenu">
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${activeDropdown === 'resources' ? 'rotate-180' : ''}`} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-card border border-border shadow-lg z-50">
                        <DropdownMenuItem className="hover:bg-accent/20 focus:bg-accent/20">
                          <Link to="/resources?type=business-tools" className="w-full text-foreground">Business Tools</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="hover:bg-accent/20 focus:bg-accent/20">
                          <Link to="/resources?type=podcasts" className="w-full text-foreground">Podcasts</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  {/* Standard nav items */}
                  <div className="flex items-center h-10">
                    <NavLink href="/subscription" label="Spryve Pro" />
                  </div>
                  <div className="flex items-center h-10">
                    <NavLink href="/newsletter" label="Newsletter" />
                  </div>
                  <div className="flex items-center h-10">
                    <NavLink href="/about" label="About" />
                  </div>
                  <div className="flex items-center h-10">
                    <NavLink href="/contact" label="Contact" />
                  </div>
                  {isAdmin && (
                    <>
                      <div className="flex items-center h-10">
                        <NavLink href="/items" label="Skill Tracks" />
                      </div>
                      <div className="flex items-center h-10">
                        <NavLink href="/dashboard" label="Founder Network" />
                      </div>
                    </>
                  )}
                  <div className="flex items-center h-10">
                    <ThemeToggle />
                  </div>
                </div>
              </div>

              {/* Desktop CTA */}
              <div className="hidden md:flex items-center h-10 space-x-3">
                {user ? (
                  <>
                    {isAdmin && (
                      <>
                        <Link 
                          to="/admin"
                          className="spryve-hover h-10 px-3 rounded-full flex items-center gap-2"
                        >
                          <Shield className="h-4 w-4 flex-shrink-0" />
                          <span className="leading-none">Admin</span>
                        </Link>
                        <Link 
                          to="/admin/payment-settings"
                          className="spryve-hover h-10 px-3 rounded-full flex items-center gap-2"
                        >
                          <Database className="h-4 w-4 flex-shrink-0" />
                          <span className="leading-none">Settings</span>
                        </Link>
                      </>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button 
                          className="spryve-hover h-10 px-3 rounded-full flex items-center gap-2"
                        >
                          <User className="h-4 w-4 flex-shrink-0" />
                          <span className="max-w-24 truncate leading-none">
                            {profile?.full_name || user.email?.split('@')[0]}
                          </span>
                          <Badge 
                            variant={isAdmin ? "default" : "secondary"}
                            className="text-xs leading-none"
                          >
                            {userRole}
                          </Badge>
                        </button>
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
              <div className="md:hidden flex items-center gap-2">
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
                {/* Hamburger menu button - high visibility */}
                <button
                  onClick={() => setMobileOpen(true)}
                  className="relative z-50 flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl bg-foreground/[0.06] border border-border text-foreground hover:bg-foreground/[0.12] active:scale-90 transition-all duration-150 md:hidden"
                  aria-label="Open menu"
                  aria-expanded={mobileOpen}
                  style={{ color: 'rgba(255,255,255,0.95)' }}
                >
                  <Menu className="h-5 w-5 dark:text-white text-foreground" strokeWidth={2.5} />
                </button>
              </div>
            </div>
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

      {/* Mobile Drawer - Rendered outside nav, at document level */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[9998] md:hidden">
          {/* Overlay */}
          <div 
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          
          {/* Drawer Panel */}
          <div 
            className="fixed top-0 right-0 h-screen bg-[#0B1220] text-white border-l border-white/[0.12] z-[9999] overflow-y-auto animate-slide-in-right"
            style={{ 
              width: 'min(86vw, 380px)',
              boxShadow: '-20px 0 70px rgba(0,0,0,0.65)'
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.12]">
              <Link 
                to="/" 
                onClick={closeMenu}
                className={`text-xl font-bold transition-all duration-300 ${
                  isPaid 
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#22D3EE] bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(34,211,238,0.35)]' 
                    : 'text-white'
                }`}
              >
                Spryve
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-10 h-10 rounded-lg text-white hover:text-cyan-300 hover:bg-white/10 transition-colors"
                aria-label="Close menu"
              >
                <X className="h-6 w-6" strokeWidth={2} />
              </button>
            </div>

            {/* Drawer Content - Menu Links */}
            <nav className="px-5 py-6">
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => handleMobileNav('/')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleMobileNav('/programs')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Launch Paths
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleMobileNav('/resources')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Build Library
                  </button>
                </li>
                {isAdmin && (
                  <>
                    <li>
                      <button
                        onClick={() => handleMobileNav('/items')}
                        className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                      >
                        Skill Tracks
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={() => handleMobileNav('/dashboard')}
                        className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                      >
                        Founder Network
                      </button>
                    </li>
                  </>
                )}
                <li>
                  <button
                    onClick={() => handleMobileNav('/subscription')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Spryve Pro
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleMobileNav('/newsletter')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Newsletter
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleMobileNav('/about')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleMobileNav('/contact')}
                    className="w-full text-left py-3 text-lg text-white/90 hover:text-cyan-300 transition-colors"
                  >
                    Contact
                  </button>
                </li>
              </ul>

              {/* Action Buttons */}
              <div className="mt-8 pt-6 border-t border-white/[0.12] space-y-3">
                <div className="flex justify-center pb-2">
                  <ThemeToggle />
                </div>
                
                {user ? (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-base h-12 bg-white/5 border-white/20 text-white hover:bg-white/10"
                      onClick={() => handleMobileNav('/dashboard')}
                    >
                      <Database className="h-4 w-4 mr-2" />
                      Dashboard
                    </Button>
                    
                    {isAdmin && (
                      <>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-base h-12 bg-white/5 border-white/20 text-white hover:bg-white/10"
                          onClick={() => handleMobileNav('/admin')}
                        >
                          <Shield className="h-4 w-4 mr-2" />
                          Admin Panel
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-base h-12 bg-white/5 border-white/20 text-white hover:bg-white/10"
                          onClick={() => handleMobileNav('/admin/payment-settings')}
                        >
                          <Database className="h-4 w-4 mr-2" />
                          Settings
                        </Button>
                      </>
                    )}
                    
                    <Button 
                      variant="destructive" 
                      className="w-full justify-start text-base h-12"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full text-base h-12 bg-white/5 border-white/20 text-white hover:bg-white/10"
                      onClick={() => handleMobileNav('/auth')}
                    >
                      Sign In
                    </Button>
                    <Button 
                      className="w-full text-base h-12 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white"
                      onClick={() => handleMobileNav('/auth?tab=signup')}
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;