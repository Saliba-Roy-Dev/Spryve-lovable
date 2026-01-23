import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AdminPreviewProvider } from "@/contexts/AdminPreviewContext";
import { ConsentProvider } from "@/contexts/ConsentContext";
import { AdminPreviewToggle } from "@/components/AdminPreviewToggle";
import ScrollToTop from "@/components/scroll-to-top";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { PresenceTracker } from "@/components/PresenceTracker";
import ParticleBackground from "@/components/ParticleBackground";
import { PageTransition } from "@/components/PageTransition";
import AdminGuard from "./routes/AdminGuard";
import OrgAdmin from "./pages/OrgAdmin";
import AdminPaymentSettings from "./pages/AdminPaymentSettings";
import AdminBanners from "./pages/AdminBanners";
import AdminContactSettings from "./pages/AdminContactSettings";
import AdminPaymentLinks from "./pages/AdminPaymentLinks";
import AdminPurplPayments from "./pages/AdminPurplPayments";
import AdminPendingPayments from "./pages/AdminPendingPayments";
import AdminSubscriptions from "./pages/AdminSubscriptions";
import SubscriptionAnalytics from "./pages/SubscriptionAnalytics";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminUsers from "./pages/AdminUsers";
import AdminAuditLog from "./pages/AdminAuditLog";
import AdminResources from "./pages/AdminResources";
import AdminPrograms from "./pages/AdminPrograms";
import AdminActivityDashboard from "./pages/AdminActivityDashboard";
import AdminNewsletter from "./pages/AdminNewsletter";
import AdminNewsletterIssues from "./pages/AdminNewsletterIssues";
import NewsletterDetail from "./pages/NewsletterDetail";
import NewsletterUnsubscribe from "./pages/NewsletterUnsubscribe";
import AdminUnsubscribeAnalytics from "./pages/AdminUnsubscribeAnalytics";
import AdminComingSoon from "./pages/AdminComingSoon";
import Index from "./pages/Index";
import Programs from "./pages/Programs";
import Resources from "./pages/Resources";
import Subscription from "./pages/Subscription";
import SubscriptionManagement from "./pages/SubscriptionManagement";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import Auth from "./pages/Auth";
import Items from "./pages/Items";
import Dashboard from "./pages/Dashboard";
import Signup from "./pages/Signup";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Newsletter from "./pages/Newsletter";
import Settings from "./pages/Settings";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import NotFound from "./pages/NotFound";
import PaymentCallback from "./pages/PaymentCallback";
import Receipt from "./pages/Receipt";
import PaymentConfirm from "./pages/PaymentConfirm";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import ProtectedRoute from "./components/ProtectedRoute";
import CookieBanner from "./components/legal/CookieBanner";
import CookieSettingsModal from "./components/legal/CookieSettingsModal";
import { initHeaderHeightObserver } from "@/lib/header-height";
import { AnimatePresence, motion } from "framer-motion";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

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
    console.error('App Error Boundary caught an error:', error, errorInfo);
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
          <Routes location={location}>
            <Route path="/" element={<Index />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/resources" element={<Resources />} />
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
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          <Route path="/newsletter" element={<Newsletter />} />
          <Route path="/newsletter/:slug" element={<NewsletterDetail />} />
          <Route path="/newsletter/unsubscribe/confirm" element={<NewsletterUnsubscribe />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />
            <Route path="/auth" element={<Auth />} />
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
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnalyticsTracker>
      </main>
    </PageTransition>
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
                      <ParticleBackground particleCount={50} />
                      <ScrollToTop />
                      <AnimatedRoutes />
                      <CookieSettingsModal />
                      <CookieBanner />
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
