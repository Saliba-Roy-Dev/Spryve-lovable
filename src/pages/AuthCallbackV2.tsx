import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Home, Loader2, Mail } from "lucide-react";

import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";

type Status = "working" | "success" | "error" | "missing";

function safeNextPath(input: string | null): string {
  if (!input) return "/reset-password";
  if (!input.startsWith("/")) return "/reset-password";
  if (input.startsWith("//")) return "/reset-password";
  return input;
}

/**
 * /auth/callback handler for Supabase email links.
 *
 * Requirement: if `code` exists, exchange it immediately (do NOT check session first).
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
      const code = searchParams.get("code");
      const type = searchParams.get("type");

      if (!code) {
        setStatus("missing");
        setMessage(
          t("auth.callback.expiredMessage") ||
            "Missing code parameter. Please request a new link."
        );
        return;
      }

      try {
        // ✅ REQUIRED: exchange the recovery code for a session
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;

        setStatus("success");

        // Recovery links should land on the reset-password flow
        if (type === "recovery") {
          setMessage(
            t("auth.callback.verifying") || "Link verified. Redirecting..."
          );
          navigate(nextPath, { replace: true });
          return;
        }

        // Other auth emails (magic link, confirm, etc.)
        navigate(nextPath === "/reset-password" ? "/" : nextPath, {
          replace: true,
        });
      } catch (err: any) {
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

  // Error / missing link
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
