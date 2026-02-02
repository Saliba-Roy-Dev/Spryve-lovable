import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, Mail, Home } from 'lucide-react';
import { SEOHead } from '@/components/SEOHead';

/**
 * Validates that the next path is safe (internal redirect only)
 */
function safeNextPath(input: string | null): string {
  if (!input) return '/auth/reset-password';
  if (!input.startsWith('/')) return '/auth/reset-password';
  if (input.startsWith('//')) return '/auth/reset-password';
  return input;
}

const AuthCallback: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [status, setStatus] = useState<'working' | 'success' | 'error' | 'missing'>('working');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get parameters from URL
        const code = searchParams.get('code');
        const type = searchParams.get('type');
        const next = safeNextPath(searchParams.get('next'));
        
        // Also check hash for legacy/implicit flow
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const hashType = hashParams.get('type');
        const errorCode = hashParams.get('error');
        const errorDescription = hashParams.get('error_description');

        // Check for errors in URL hash
        if (errorCode) {
          throw new Error(errorDescription || `Authentication error: ${errorCode}`);
        }

        // PKCE flow: exchange code for session (preferred method)
        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) {
            throw exchangeError;
          }
          
          // For recovery links, redirect to reset password
          if (type === 'recovery') {
            setStatus('success');
            setMessage(t("auth.callback.verifying") || "Link verified. Redirecting...");
            navigate(next, { replace: true });
            return;
          }
          
          // For other auth types (magic link, signup confirmation)
          setStatus('success');
          setMessage(t("auth.callback.verifying") || "Signed in. Redirecting...");
          navigate(next === '/auth/reset-password' ? '/' : next, { replace: true });
          return;
        }

        // Legacy hash-based tokens (implicit flow / some recovery links)
        if (accessToken && refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            throw sessionError;
          }

          // If this is a password recovery, go to reset password page
          if (hashType === 'recovery') {
            setStatus('success');
            navigate('/auth/reset-password', { replace: true });
            return;
          }

          // For other types, go to the next path or home
          setStatus('success');
          navigate(next === '/auth/reset-password' ? '/' : next, { replace: true });
          return;
        }

        // Check for token_hash (email verification links)
        const tokenHash = searchParams.get('token_hash');
        if (tokenHash) {
          const verifyType = searchParams.get('type') || 'email';
          const { error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: verifyType as any,
          });
          if (verifyError) {
            throw verifyError;
          }
          setStatus('success');
          navigate(next, { replace: true });
          return;
        }

        // Check if user already has a valid session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          setStatus('success');
          navigate(next === '/auth/reset-password' ? '/' : next, { replace: true });
          return;
        }

        // No valid auth data found
        setStatus('missing');
        setMessage(t("auth.callback.expiredMessage") || "Missing code parameter. Please request a new link.");
      } catch (err: any) {
        console.error('Auth callback error:', err);
        setStatus('error');
        setMessage(err.message || t("auth.callback.expiredMessage") || "This link is invalid or expired. Please request a new one.");
      }
    };

    handleCallback();
  }, [navigate, searchParams, t]);

  // Show loading state while processing
  if (status === 'working') {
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

  // Success state (brief, before redirect)
  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <SEOHead
          title="Success"
          description="Authentication successful"
          path="/auth/callback"
          noindex={true}
        />
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-lg font-medium">{message || "Redirecting..."}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error or missing state - show with resend option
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
            {message || t("auth.callback.expiredMessage") || "This authentication link is no longer valid. Please request a new one."}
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
