import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, Mail, Home } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';

const AuthCallback: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Get the 'next' parameter for redirect after auth
  const nextPath = searchParams.get('next') || '/';

  // Cooldown timer for resend
  useEffect(() => {
    if (cooldownSeconds > 0) {
      const timer = setTimeout(() => setCooldownSeconds(cooldownSeconds - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldownSeconds]);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Check URL hash for tokens (Supabase sends tokens in hash)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');
        const errorCode = hashParams.get('error');
        const errorDescription = hashParams.get('error_description');

        // Check for errors in URL
        if (errorCode) {
          throw new Error(errorDescription || `Authentication error: ${errorCode}`);
        }

        // Also check query params for code-based flow
        const code = searchParams.get('code');
        const tokenHash = searchParams.get('token_hash');

        // Handle PKCE flow (code exchange)
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            throw exchangeError;
          }
          // Successfully exchanged code for session
          navigate(nextPath, { replace: true });
          return;
        }

        // Handle token_hash verification (email links)
        if (tokenHash) {
          const verifyType = searchParams.get('type') || 'email';
          const { error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: verifyType as any,
          });
          if (verifyError) {
            throw verifyError;
          }
          navigate(nextPath, { replace: true });
          return;
        }

        // Handle hash-based tokens (implicit flow / recovery)
        if (accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            throw sessionError;
          }

          // If this is a password recovery, go to reset password page
          if (type === 'recovery') {
            navigate('/auth/reset-password', { replace: true });
            return;
          }

          // For other types, go to the next path
          navigate(nextPath, { replace: true });
          return;
        }

        // Check if user already has a valid session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          navigate(nextPath, { replace: true });
          return;
        }

        // No valid auth data found
        throw new Error('Invalid or expired authentication link');
      } catch (err: any) {
        console.error('Auth callback error:', err);
        setError(err.message || 'Authentication failed');
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [navigate, nextPath, searchParams]);

  // Show loading state while processing
  if (isProcessing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <SEOHead
          title={t("auth.callback.title") || "Verifying..."}
          description="Verifying your authentication"
          path="/auth/callback"
          noindex={true}
        />
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">{t("auth.callback.verifying") || "Verifying your link..."}</p>
            <p className="text-sm text-muted-foreground mt-2">
              {t("auth.callback.pleaseWait") || "Please wait while we verify your authentication."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state with resend option
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
      <SEOHead
        title={t("auth.callback.errorTitle") || "Link Expired"}
        description="Authentication link error"
        path="/auth/callback"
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
          <div className="flex flex-col items-center gap-4 mt-6">
            <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardDescription className="text-destructive text-base font-medium">
              {t("auth.callback.linkExpired") || "Link Invalid or Expired"}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            {error || t("auth.callback.expiredMessage") || "This authentication link is no longer valid. Please request a new one."}
          </p>

          <div className="space-y-2">
            <Button
              variant="default"
              className="w-full"
              asChild
            >
              <Link to="/auth?view=forgot">
                <Mail className="me-2 h-4 w-4" />
                {t("auth.callback.requestNewLink") || "Request New Reset Link"}
              </Link>
            </Button>

            <Button
              variant="outline"
              className="w-full"
              asChild
            >
              <Link to="/auth">
                {t("auth.callback.backToSignIn") || "Back to Sign In"}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthCallback;
