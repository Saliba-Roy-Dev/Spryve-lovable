import { useState, useEffect } from "react";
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
import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "@/components/ui/nav-link";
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
  return <nav id="site-header" className="fixed top-0 w-full h-20 bg-background/60 backdrop-blur-xl border-b border-border/40 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full py-4">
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
              <div className="flex items-center space-x-6">
                <div className="relative group">
                  <div className="flex items-center">
                    <NavLink 
                      href="/programs" 
                      label="Startup Programs"
                      activeMatch={/^\/programs/}
                    />
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'programs' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors" aria-label="Open startup programs submenu">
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
                    <NavLink 
                      href="/resources" 
                      label="Resources"
                      activeMatch={/^\/resources/}
                    />
                    <DropdownMenu onOpenChange={open => setActiveDropdown(open ? 'resources' : null)}>
                      <DropdownMenuTrigger className="ml-1 text-muted-foreground hover:text-primary transition-colors" aria-label="Open resources submenu">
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
                <NavLink href="/subscription" label="Subscription" />
                <NavLink href="/newsletter" label="Newsletter" />
                <NavLink href="/about" label="About Us" />
                <NavLink href="/contact" label="Contact Us" />
              </div>
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            {user ? <>
                {isAdmin && (
                  <>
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
                    <Button 
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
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

          {/* Mobile menu button and auth */}
          <div className="md:hidden flex items-center gap-2">
            {!user && location.pathname !== '/auth' && (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/auth">Sign In</Link>
                </Button>
                <Button size="sm" className="bg-gradient-primary hover:shadow-glow" asChild>
                  <Link to="/auth?tab=signup">Sign Up</Link>
                </Button>
              </>
            )}
            <Button variant="ghost" size="sm" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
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
                      Ignitia
                    </h1>
                  </Link>
                  <button
                    onClick={closeMenu}
                    className="h-11 w-11 grid place-items-center rounded-xl hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Menu content */}
                <nav className="px-4 py-4">
                  <div className="space-y-3 text-lg">
                    {/* Startup Programs Section */}
                    <div className="space-y-2">
                      <NavLink 
                        href="/programs"
                        label="Startup Programs"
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

                    {/* Resources Section */}
                    <div className="space-y-2">
                      <NavLink 
                        href="/resources"
                        label="Resources"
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
                      label="Subscription"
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
                      label="About Us"
                      onClick={closeMenu}
                      className="block py-2"
                    />
                    
                    <Separator className="my-2" />
                    
                    <NavLink 
                      href="/contact"
                      label="Contact Us"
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
                                Payment Settings
                              </Link>
                            </Button>
                          </>
                        )}
                        
                        <Button 
                          variant="outline" 
                          className="w-full justify-start text-base h-12 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                          onClick={handleSignOut}
                        >
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </>
                    ) : location.pathname !== '/auth' ? (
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
                          className="w-full bg-gradient-primary hover:shadow-glow text-base h-12 transition-all duration-300"
                          asChild
                        >
                          <Link to="/auth?tab=signup" onClick={closeMenu}>
                            Get Started For Free
                          </Link>
                        </Button>
                      </>
                    ) : null}
                  </div>
                </nav>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>
      </div>
    </nav>;
};
export default Navigation;