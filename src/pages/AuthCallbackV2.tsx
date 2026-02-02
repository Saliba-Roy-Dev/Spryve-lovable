import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Home, Loader2, Mail } from "lucide-react";

import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

type Status = "working" | "success" | "error";

function safeNextPath(input: string | null): string {
  if (!input) return "/reset-password";
  if (!input.startsWith("/")) return "/reset-password";
  if (input.startsWith("//")) return "/reset-password";
  return input;
}

/**
 * Read parameters from URL hash (for implicit flow / some recovery links)
 */
function readHashParams(): URLSearchParams {
  if (typeof window === "undefined") return new URLSearchParams();
  const hash = window.location.hash?.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  return new URLSearchParams(hash || "");
}

/**
 * /auth/callback handler for Supabase email links.
 *
 * Supports THREE auth flows:
 * 1. PKCE code exchange (code query param)
 * 2. Token hash verification (token_hash query/hash param)
 * 3. Hash-based tokens (access_token + refresh_token in hash)
 */
const AuthCallbackV2: React.FC = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [status, setStatus] = useState<Status>("working");
  const [message, setMessage] = useState<string>(
    t("auth.callback.verifying") || "Verifying your link..."
  );

  const nextPath = useMemo(
    () => safeNextPath(searchParams.get("next")),
    [searchParams]
  );

  useEffect(() => {
    const run = async () => {
      try {
        const hashParams = readHashParams();
        
        // Get type from query or hash
        const type = searchParams.get("type") || hashParams.get("type") || "";
        
        // 1) Query params (preferred)
        const code = searchParams.get("code");
        const tokenHash = searchParams.get("token_hash");
        
        // 2) Hash params (fallback for some flows)
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const hashTokenHash = hashParams.get("token_hash");
        const errorCode = hashParams.get("error");
        const errorDescription = hashParams.get("error_description");

        // Check for errors in URL hash
        if (errorCode) {
          throw new Error(errorDescription || `Authentication error: ${errorCode}`);
        }

        // A) PKCE code exchange (most common for new links)
        if (code) {
          console.log("[AuthCallback] Exchanging PKCE code...");
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          
          setStatus("success");
          setMessage(t("auth.callback.verifying") || "Verified. Redirecting...");
          navigate(type === "recovery" ? "/reset-password" : nextPath, { replace: true });
          return;
        }

        // B) Token hash verification (recovery links with token_hash)
        const th = tokenHash || hashTokenHash;
        if (th) {
          console.log("[AuthCallback] Verifying token_hash...");
          const verifyType = (type || "recovery") as any;
          const { error } = await supabase.auth.verifyOtp({
            type: verifyType,
            token_hash: th,
          });
          if (error) throw error;
          
          setStatus("success");
          setMessage(t("auth.callback.verifying") || "Verified. Redirecting...");
          navigate(type === "recovery" ? "/reset-password" : nextPath, { replace: true });
          return;
        }

        // C) Hash-based access/refresh tokens (implicit flow)
        if (accessToken && refreshToken) {
          console.log("[AuthCallback] Setting session from hash tokens...");
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) throw error;
          
          setStatus("success");
          setMessage(t("auth.callback.verifying") || "Verified. Redirecting...");
          navigate(type === "recovery" ? "/reset-password" : nextPath, { replace: true });
          return;
        }

        // D) Check if user already has a valid session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          console.log("[AuthCallback] Existing session found, redirecting...");
          setStatus("success");
          navigate(nextPath === "/reset-password" ? "/" : nextPath, { replace: true });
          return;
        }

        // No valid auth parameters found
        throw new Error(
          t("auth.callback.expiredMessage") || 
          "Missing recovery parameters. Please request a new link."
        );
      } catch (err: any) {
        console.error("[AuthCallback] Error:", err);
        setStatus("error");
        setMessage(
          err?.message ||
          t("auth.callback.expiredMessage") ||
          "This link is invalid or expired. Please request a new one."
        );
      }
    };

    run();
  }, [navigate, nextPath, searchParams, t]);

  // Loading / Success state
  if (status === "working" || status === "success") {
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
            <p className="text-lg font-medium">{message}</p>
            <p className="text-sm text-muted-foreground mt-2">
              {t("auth.callback.pleaseWait") ||
                "Please wait while we verify your authentication."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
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
          className="absolute top-3 end-3 z-10 rounded-full bg-background/40 backdrop-blur-sm hover:bg-accent transition-colors shadow-md"
          asChild
        >
          <Link to="/" aria-label={t("auth.backToHome")}>
            <Home className="h-4 w-4" />
          </Link>
        </Button>

        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            <Link
              to="/"
              className="bg-gradient-primary bg-clip-text text-transparent hover:opacity-80 transition-opacity"
            >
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
          <p className="text-sm text-muted-foreground text-center">{message}</p>

          <div className="space-y-2">
            <Button variant="default" className="w-full" asChild>
              <Link to="/auth?view=forgot">
                <Mail className="me-2 h-4 w-4" />
                {t("auth.callback.requestNewLink") || "Request New Reset Link"}
              </Link>
            </Button>

            <Button variant="outline" className="w-full" asChild>
              <Link to="/auth">{t("auth.callback.backToSignIn") || "Back to Sign In"}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthCallbackV2;
