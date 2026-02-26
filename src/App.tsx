import React, { useEffect, Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AdminPreviewProvider } from "@/contexts/AdminPreviewContext";
import { ConsentProvider } from "@/contexts/ConsentContext";
import { AdminPreviewToggle } from "@/components/AdminPreviewToggle";
import ScrollToTop from "@/components/scroll-to-top";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { PresenceTracker } from "@/components/PresenceTracker";
import { PageTransition } from "@/components/PageTransition";
import AdminGuard from "./routes/AdminGuard";
import ProtectedRoute from "./components/ProtectedRoute";
import { initHeaderHeightObserver } from "@/lib/header-height";
import { AnimatePresence } from "framer-motion";

// Lazy load non-critical components for better initial load performance
const ParticleBackground = lazy(() => import("@/components/ParticleBackground"));
const CookieBanner = lazy(() => import("./components/legal/CookieBanner"));
const CookieSettingsModal = lazy(() => import("./components/legal/CookieSettingsModal"));

// Lazy load admin pages (rarely accessed on initial load)
const OrgAdmin = lazy(() => import("./pages/OrgAdmin"));
const AdminPaymentSettings = lazy(() => import("./pages/AdminPaymentSettings"));
const AdminBanners = lazy(() => import("./pages/AdminBanners"));
const AdminContactSettings = lazy(() => import("./pages/AdminContactSettings"));
const AdminPaymentLinks = lazy(() => import("./pages/AdminPaymentLinks"));
const AdminPurplPayments = lazy(() => import("./pages/AdminPurplPayments"));
const AdminPendingPayments = lazy(() => import("./pages/AdminPendingPayments"));
const AdminSubscriptions = lazy(() => import("./pages/AdminSubscriptions"));
const SubscriptionAnalytics = lazy(() => import("./pages/SubscriptionAnalytics"));
const AdminAnalytics = lazy(() => import("./pages/AdminAnalytics"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const AdminAuditLog = lazy(() => import("./pages/AdminAuditLog"));
const AdminResources = lazy(() => import("./pages/AdminResources"));
const AdminPrograms = lazy(() => import("./pages/AdminPrograms"));
const AdminActivityDashboard = lazy(() => import("./pages/AdminActivityDashboard"));
const AdminNewsletter = lazy(() => import("./pages/AdminNewsletter"));
const AdminNewsletterIssues = lazy(() => import("./pages/AdminNewsletterIssues"));
const AdminUnsubscribeAnalytics = lazy(() => import("./pages/AdminUnsubscribeAnalytics"));
const AdminComingSoon = lazy(() => import("./pages/AdminComingSoon"));
const AdminTemplates = lazy(() => import("./pages/AdminTemplates"));

// Lazy load secondary pages (not on critical path)
const NewsletterDetail = lazy(() => import("./pages/NewsletterDetail"));
const NewsletterUnsubscribe = lazy(() => import("./pages/NewsletterUnsubscribe"));
const Subscription = lazy(() => import("./pages/Subscription"));
const SubscriptionManagement = lazy(() => import("./pages/SubscriptionManagement"));
const SubscriptionSuccess = lazy(() => import("./pages/SubscriptionSuccess"));
const Items = lazy(() => import("./pages/Items"));
const Templates = lazy(() => import("./pages/Templates"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Signup = lazy(() => import("./pages/Signup"));
const Settings = lazy(() => import("./pages/Settings"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const PaymentCallback = lazy(() => import("./pages/PaymentCallback"));
const Receipt = lazy(() => import("./pages/Receipt"));
const PaymentConfirm = lazy(() => import("./pages/PaymentConfirm"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentFailed = lazy(() => import("./pages/PaymentFailed"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const AuthCallbackV2 = lazy(() => import("./pages/AuthCallbackV2"));

// Eagerly load critical pages (homepage, auth, main content)
import Index from "./pages/Index";
import Programs from "./pages/Programs";
import Resources from "./pages/Resources";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Newsletter from "./pages/Newsletter";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Minimal loading fallback for lazy components
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

// Error Boundary Component  
class ErrorBoundary extends React.Component<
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
    // Only log in development
    if (import.meta.env.DEV) {
      console.error('App Error Boundary caught an error:', error, errorInfo);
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

// Animated Routes wrapper
function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <PageTransition>
      <main>
        <AnalyticsTracker>
          <PresenceTracker />
          <Suspense fallback={<PageLoader />}>
            <Routes location={location}>
              {/* Critical pages - eagerly loaded */}
              <Route path="/" element={<Index />} />
              <Route path="/programs" element={<Programs />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/newsletter" element={<Newsletter />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/auth/callback" element={<AuthCallbackV2 />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/auth/reset-password" element={<ResetPassword />} />
              <Route path="/forgot-password" element={<Navigate to="/auth?view=forgot" replace />} />
              <Route path="/login" element={<Navigate to="/auth" replace />} />
              
              {/* Secondary pages - lazy loaded */}
              <Route path="/templates" element={<Templates />} />
              <Route path="/subscription" element={<Subscription />} />
              <Route path="/subscription/success" element={<SubscriptionSuccess />} />
              <Route
                path="/subscription/manage" 
                element={
                  <ProtectedRoute>
                    <SubscriptionManagement />
                  </ProtectedRoute>
                } 
              />
              <Route path="/payment-callback" element={<PaymentCallback />} />
              <Route path="/payment/confirm" element={<PaymentConfirm />} />
              <Route path="/payment/success" element={<PaymentSuccess />} />
              <Route path="/payment/failed" element={<PaymentFailed />} />
              <Route path="/newsletter/:slug" element={<NewsletterDetail />} />
              <Route path="/newsletter/unsubscribe/confirm" element={<NewsletterUnsubscribe />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              <Route path="/signup" element={<Signup />} />
              <Route 
                path="/receipt/:receiptNumber" 
                element={
                  <ProtectedRoute>
                    <Receipt />
                  </ProtectedRoute>
                } 
              />
              <Route
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/items" 
                element={
                  <ProtectedRoute>
                    <Items />
                  </ProtectedRoute>
                } 
              />
              
              {/* Admin pages - lazy loaded */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute>
                    <OrgAdmin />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/payment-settings" 
                element={
                  <ProtectedRoute>
                    <AdminPaymentSettings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/banners"
                element={
                  <ProtectedRoute>
                    <AdminBanners />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/contact-settings" 
                element={
                  <ProtectedRoute>
                    <AdminContactSettings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/payment-links" 
                element={
                  <ProtectedRoute>
                    <AdminPaymentLinks />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/purpl-payments" 
                element={
                  <ProtectedRoute>
                    <AdminPurplPayments />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/pending-payments" 
                element={
                  <ProtectedRoute>
                    <AdminPendingPayments />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/subscriptions"
                element={
                  <ProtectedRoute>
                    <AdminSubscriptions />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/subscription-analytics" 
                element={
                  <ProtectedRoute>
                    <SubscriptionAnalytics />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/analytics" 
                element={
                  <ProtectedRoute>
                    <AdminAnalytics />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/users" 
                element={
                  <ProtectedRoute>
                    <AdminUsers />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/audit-log" 
                element={
                  <ProtectedRoute>
                    <AdminAuditLog />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/resources" 
                element={
                  <ProtectedRoute>
                    <AdminResources />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/programs" 
                element={
                  <ProtectedRoute>
                    <AdminPrograms />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/activity-dashboard" 
                element={
                  <ProtectedRoute>
                    <AdminActivityDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/newsletter" 
                element={
                  <ProtectedRoute>
                    <AdminNewsletter />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/newsletter-issues" 
                element={
                  <ProtectedRoute>
                    <AdminNewsletterIssues />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/unsubscribe-analytics" 
                element={
                  <ProtectedRoute>
                    <AdminUnsubscribeAnalytics />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/coming-soon" 
                element={
                  <ProtectedRoute>
                    <AdminGuard>
                      <AdminComingSoon />
                    </AdminGuard>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/templates" 
                element={
                  <ProtectedRoute>
                    <AdminTemplates />
                  </ProtectedRoute>
                } 
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AnalyticsTracker>
      </main>
    </PageTransition>
  );
}

// Deferred particle background - only loads after idle
function DeferredParticleBackground() {
  const [shouldRender, setShouldRender] = React.useState(false);

  useEffect(() => {
    // Defer particle background until after initial paint
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => setShouldRender(true), { timeout: 2000 });
      return () => cancelIdleCallback(id);
    } else {
      // Fallback for Safari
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

// Deferred cookie components - only loads after user has had time to view content
function DeferredCookieComponents() {
  const [shouldRender, setShouldRender] = React.useState(false);

  useEffect(() => {
    // Delay cookie banner/modal to not block initial render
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

const App: React.FC = () => {
  useEffect(() => {
    return initHeaderHeightObserver();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem={true}>
          <AuthProvider>
            <AdminPreviewProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <AdminPreviewToggle />
                <BrowserRouter>
                  <LanguageProvider>
                    <ConsentProvider>
                      <DeferredParticleBackground />
                      <ScrollToTop />
                      <AnimatedRoutes />
                      <DeferredCookieComponents />
                    </ConsentProvider>
                  </LanguageProvider>
                </BrowserRouter>
              </TooltipProvider>
            </AdminPreviewProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;