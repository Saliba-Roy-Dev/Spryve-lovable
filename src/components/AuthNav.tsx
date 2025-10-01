import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useIsAdmin } from '@/hooks/useIsAdmin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Settings, Database, Shield } from 'lucide-react';

const AuthNav = () => {
  // Add error boundary for auth context
  let auth;
  try {
    auth = useAuth();
  } catch (error) {
    console.error('AuthNav: Failed to access auth context:', error);
    return null;
  }

  const { user, signOut, profile, userRole, loading } = auth;
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();

  console.log('AuthNav render:', { user: !!user, loading, profile, userRole, isAdmin });

  // Don't render anything while loading
  if (loading) {
    console.log('AuthNav: Still loading...');
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  if (!user) {
    // Don't show Sign In button on the auth page
    if (location.pathname === '/auth') {
      return null;
    }
    
    return (
      <div className="fixed top-4 right-4 z-50">
        <Button 
          asChild 
          size="sm"
          className="bg-card/90 backdrop-blur-sm border border-border/50 hover:bg-card/95"
        >
          <Link to="/auth">Sign In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      {isAdmin && (
        <Button 
          asChild
          variant="outline"
          size="sm"
          className="bg-card/90 backdrop-blur-sm border border-border/50 hover:bg-card/95"
        >
          <Link to="/admin" className="flex items-center gap-2">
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
            className="bg-card/90 backdrop-blur-sm border border-border/50 hover:bg-card/95 flex items-center gap-2"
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
        <DropdownMenuContent align="end" className="w-56 z-[100]">
          <div className="px-2 py-1.5">
            <p className="text-sm font-medium">{profile?.full_name || 'User'}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard" className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Dashboard
              </Link>
            </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default AuthNav;