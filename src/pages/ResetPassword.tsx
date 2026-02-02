import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2, Eye, EyeOff, Home, ArrowLeft } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';
import { useToast } from '@/hooks/use-toast';

const ResetPassword = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [passwordStrength, setPasswordStrength] = useState<'weak' | 'medium' | 'strong'>('weak');
  const [isValidSession, setIsValidSession] = useState<boolean | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  const validatePassword = (password: string) => {
    const errors: string[] = [];
    let strength: 'weak' | 'medium' | 'strong' = 'weak';
    
    if (password.length < 8) errors.push(t("auth.password.min8"));
    if (!/[A-Z]/.test(password)) errors.push(t("auth.password.uppercase"));
    if (!/[a-z]/.test(password)) errors.push(t("auth.password.lowercase"));
    if (!/[0-9]/.test(password)) errors.push(t("auth.password.number"));
    if (!/[^A-Za-z0-9]/.test(password)) errors.push(t("auth.password.special"));
    
    if (errors.length === 0) strength = 'strong';
    else if (errors.length <= 2) strength = 'medium';
    
    setPasswordErrors(errors);
    setPasswordStrength(strength);
    
    return errors.length === 0;
  };

  // Check for valid recovery session
  // The session should already be established by /auth/callback before arriving here
  useEffect(() => {
    const checkRecoverySession = async () => {
      setIsCheckingSession(true);
      
      try {
        // First, check if there's a session already (set by /auth/callback)
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session) {
          // User has a valid session - allow password reset
          setIsValidSession(true);
          setIsCheckingSession(false);
          return;
        }

        // Fallback: Check URL hash for legacy recovery links that bypass /auth/callback
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');
        
        if (type === 'recovery' && accessToken && refreshToken) {
          // Set the session from the recovery link
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          
          if (error) {
            console.error('Error setting recovery session:', error);
            setIsValidSession(false);
          } else {
            setIsValidSession(true);
          }
        } else {
          // No session and no recovery tokens - invalid state
          setIsValidSession(false);
        }
      } catch (error) {
        console.error('Error checking recovery session:', error);
        setIsValidSession(false);
      }
      
      setIsCheckingSession(false);
    };

    checkRecoverySession();

    // Listen for password recovery event (backup listener)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setIsValidSession(true);
        setIsCheckingSession(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password strength
    if (!validatePassword(newPassword)) {
      return;
    }
    
    // Check passwords match
    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: t("auth.resetPassword.error"),
        description: t("auth.resetPassword.passwordMismatch"),
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      
      if (error) {
        toast({
          variant: "destructive",
          title: t("auth.resetPassword.error"),
          description: error.message,
        });
      } else {
        toast({
          title: t("auth.resetPassword.success"),
          description: t("auth.resetPassword.successMessage"),
        });
        // Sign out and redirect to auth page
        await supabase.auth.signOut();
        navigate('/auth', { replace: true });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t("auth.resetPassword.error"),
        description: error.message || t("auth.resetPassword.genericError"),
      });
    }
    
    setIsSubmitting(false);
  };

  // Loading state while checking session
  if (isCheckingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <SEOHead
          title={t("auth.resetPassword.title")}
          description={t("auth.resetPassword.description")}
          path="/auth/reset-password"
          noindex={true}
        />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Invalid or expired link
  if (isValidSession === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <SEOHead
          title={t("auth.resetPassword.title")}
          description={t("auth.resetPassword.description")}
          path="/auth/reset-password"
          noindex={true}
        />
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              <Link to="/" className="bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
                Spryve
              </Link>
            </CardTitle>
            <CardDescription className="text-destructive flex items-center justify-center gap-2 mt-4">
              <AlertCircle className="h-5 w-5" />
              {t("auth.resetPassword.invalidLink")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              {t("auth.resetPassword.invalidLinkMessage")}
            </p>
            <Button
              variant="outline"
              className="w-full"
              asChild
            >
              <Link to="/auth?view=forgot">
                <ArrowLeft className="me-2 h-4 w-4" />
                {t("auth.resetPassword.backToForgot")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
      <SEOHead
        title={t("auth.resetPassword.title")}
        description={t("auth.resetPassword.description")}
        path="/auth/reset-password"
        noindex={true}
      />
      <Card className="w-full max-w-md relative">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 end-3 z-10 rounded-full bg-black/20 backdrop-blur-sm hover:bg-accent transition-colors shadow-md"
          asChild
        >
          <Link to="/" aria-label={t("auth.backToHome")}>
            <Home className="h-4 w-4" />
          </Link>
        </Button>
        
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            <Link to="/" className="bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity">
              Spryve
            </Link>
          </CardTitle>
          <CardDescription>
            {t("auth.resetPassword.subtitle")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">{t("auth.resetPassword.newPassword")}</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder={t("auth.password.createPlaceholder")}
                  value={newPassword}
                  onChange={(e) => {
                    const value = e.target.value;
                    setNewPassword(value);
                    if (value) validatePassword(value);
                  }}
                  required
                  className={`pe-10 ${passwordErrors.length > 0 && newPassword ? 'border-destructive' : ''}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute end-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
              {newPassword && (
                <>
                  {/* Password strength indicator */}
                  <div className="space-y-2">
                    <div className="flex gap-1">
                      <div className={`h-1 flex-1 rounded ${passwordStrength === 'weak' ? 'bg-destructive' : passwordStrength === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
                      <div className={`h-1 flex-1 rounded ${passwordStrength === 'medium' || passwordStrength === 'strong' ? passwordStrength === 'medium' ? 'bg-yellow-500' : 'bg-green-500' : 'bg-muted'}`} />
                      <div className={`h-1 flex-1 rounded ${passwordStrength === 'strong' ? 'bg-green-500' : 'bg-muted'}`} />
                    </div>
                    <p className={`text-xs ${passwordStrength === 'weak' ? 'text-destructive' : passwordStrength === 'medium' ? 'text-yellow-600' : 'text-green-600'}`}>
                      {t("auth.password.strength")}: {t(`auth.password.${passwordStrength}`)}
                    </p>
                  </div>
                  
                  {/* Password requirements */}
                  {passwordErrors.length > 0 ? (
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p className="font-medium">{t("auth.password.requirements")}</p>
                      <ul className="space-y-0.5">
                        {passwordErrors.map((error, idx) => (
                          <li key={idx} className="flex items-center gap-1 text-destructive">
                            <AlertCircle className="h-3 w-3" />
                            {error}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle2 className="h-3 w-3" />
                      {t("auth.password.strongPassword")}
                    </div>
                  )}
                </>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirm-password">{t("auth.resetPassword.confirmPassword")}</Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t("auth.resetPassword.confirmPlaceholder")}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className={`pe-10 ${confirmPassword && newPassword !== confirmPassword ? 'border-destructive' : ''}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute end-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
              {confirmPassword && newPassword !== confirmPassword && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {t("auth.resetPassword.passwordMismatch")}
                </p>
              )}
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting || passwordErrors.length > 0 || newPassword !== confirmPassword}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="me-2 h-4 w-4 animate-spin" />
                  {t("auth.resetPassword.updating")}
                </>
              ) : (
                t("auth.resetPassword.updatePassword")
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ResetPassword;
