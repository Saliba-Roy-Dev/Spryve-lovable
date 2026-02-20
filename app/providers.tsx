"use client";

import React, { useEffect, Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AdminPreviewProvider } from "@/contexts/AdminPreviewContext";
import { ConsentProvider } from "@/contexts/ConsentContext";
import { AdminPreviewToggle } from "@/components/AdminPreviewToggle";
import { PresenceTracker } from "@/components/PresenceTracker";
import { initHeaderHeightObserver } from "@/lib/header-height";

// Lazy loaded non-critical components (mirrors original App.tsx behavior)
const ParticleBackground = lazy(() => import("@/components/ParticleBackground"));
const CookieBanner = lazy(() => import("@/components/legal/CookieBanner"));
const CookieSettingsModal = lazy(() => import("@/components/legal/CookieSettingsModal"));

// Minimal loading fallback for lazy components
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

// Error Boundary component (ported from src/App.tsx)
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (process.env.NODE_ENV === "development") {
      // eslint-disable-next-line no-console
      console.error("App Error Boundary caught an error:", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-muted-foreground mb-4">
              Please refresh the page to try again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function DeferredParticleBackground() {
  const [shouldRender, setShouldRender] = React.useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = (window as any).requestIdleCallback(
        () => setShouldRender(true),
        { timeout: 2000 }
      );
      return () => (window as any).cancelIdleCallback(id);
    } else {
      const timer = setTimeout(() => setShouldRender(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!shouldRender) return null;

  return (
    <Suspense fallback={null}>
      <ParticleBackground particleCount={50} />
    </Suspense>
  );
}

function DeferredCookieComponents() {
  const [shouldRender, setShouldRender] = React.useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShouldRender(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!shouldRender) return null;

  return (
    <Suspense fallback={null}>
      <CookieSettingsModal />
      <CookieBanner />
    </Suspense>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    return initHeaderHeightObserver();
  }, []);

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <AdminPreviewProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <AdminPreviewToggle />
                <LanguageProvider>
                  <ConsentProvider>
                    <DeferredParticleBackground />
                    {/* Presence tracking mirrors original behavior */}
                    <PresenceTracker />
                    {/* Routed content from Next.js App Router */}
                    <Suspense fallback={<PageLoader />}>{children}</Suspense>
                    <DeferredCookieComponents />
                  </ConsentProvider>
                </LanguageProvider>
              </TooltipProvider>
            </AdminPreviewProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

