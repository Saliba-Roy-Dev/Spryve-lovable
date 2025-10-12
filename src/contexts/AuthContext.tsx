import React from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
}

interface UserRole {
  role: 'admin' | 'user';
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  userRole: 'admin' | 'user' | null;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any }>;
  signOut: () => Promise<{ error: Error | null }>;
  isAdmin: boolean;
  loading: boolean;
  isFirstTimeUser: boolean;
  clearFirstTimeUserFlag: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'user' | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);
  const { toast } = useToast();

  const checkIfFirstTimeUser = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('signup_info')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();
      
      // If no signup_info exists, this is a first-time user
      if (!data) {
        setIsFirstTimeUser(true);
      }
    } catch (error) {
      console.error('Error checking first-time user status:', error);
    }
  };

  const fetchProfile = async (userId: string) => {
    try {
      // Fetch profile with maybeSingle to handle missing profiles
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        if (import.meta.env.DEV) {
          console.error('Error fetching profile:', profileError);
        }
        setLoading(false);
        return;
      }

      // Create profile if it doesn't exist
      if (!profileData) {
        const { data: userData } = await supabase.auth.getUser();
        const { data: newProfile, error: createError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: userData.user?.email || null,
            full_name: userData.user?.user_metadata?.full_name || null,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating profile:', createError);
          setLoading(false);
          return;
        }

        setProfile(newProfile);
      } else {
        setProfile(profileData);
      }

      // Fetch user role
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (roleError) {
        console.error('Error fetching role:', roleError);
        setLoading(false);
        return;
      }

      // Create default user role if it doesn't exist
      if (!roleData) {
        const { data: newRole, error: createRoleError } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role: 'user' })
          .select()
          .single();

        if (createRoleError) {
          console.error('Error creating role:', createRoleError);
          setUserRole('user'); // Default to user role
        } else {
          setUserRole(newRole.role);
        }
      } else {
        setUserRole(roleData.role);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error in fetchProfile:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Only log in development environment
      if (import.meta.env.DEV) {
        console.log('Auth state changed:', event);
      }
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        // Check if this is a new sign-up
        if (event === 'SIGNED_IN') {
          setTimeout(() => {
            checkIfFirstTimeUser(session.user.id);
          }, 0);
        }
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
        setUserRole(null);
        setIsFirstTimeUser(false);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        toast({
          variant: "destructive",
          title: "Sign in failed",
          description: error.message,
        });
      } else {
        toast({
          title: "Welcome back!",
          description: "You have been signed in successfully.",
        });
      }
      
      return { error };
    } catch (error) {
      console.error('Sign in error:', error);
      return { error };
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName || '',
          },
        },
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Sign up failed",
          description: error.message,
        });
      } else {
        toast({
          title: "Account created!",
          description: "Please check your email to verify your account.",
        });
      }

      return { error };
    } catch (error) {
      console.error('Sign up error:', error);
      return { error };
    }
  };

  const clearFirstTimeUserFlag = () => {
    setIsFirstTimeUser(false);
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
      
      return { error: null };
    } catch (error: any) {
      console.error('Sign out error:', error);
      
      // If session is missing/expired on server, treat as successful logout
      if (error?.message?.includes('Auth session missing') || 
          error?.message?.includes('session_not_found') ||
          error?.code === 'session_not_found') {
        
        // Clear local session state
        setUser(null);
        setSession(null);
        setProfile(null);
        setUserRole(null);
        
        toast({
          title: "Signed out",
          description: "You have been signed out successfully.",
        });
        
        return { error: null };
      }
      
      // For other errors, show error message
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to sign out. Please try again.",
      });
      return { error: error as Error };
    }
  };

  const value: AuthContextType = {
    user,
    session,
    profile,
    userRole,
    signIn,
    signUp,
    signOut,
    isAdmin: userRole === 'admin',
    loading,
    isFirstTimeUser,
    clearFirstTimeUserFlag,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};