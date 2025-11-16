import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CalendarDays, CreditCard, AlertCircle, Crown, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface SubscriptionData {
  is_premium: boolean;
  premium_until: string | null;
}

const SubscriptionManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);

  useEffect(() => {
    document.title = "Manage Subscription - Ignitia";
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    async function fetchSubscription() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('is_premium, premium_until')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        setSubscription(data);
      } catch (error) {
        console.error('Failed to fetch subscription:', error);
        toast.error("Failed to load subscription details");
      } finally {
        setLoading(false);
      }
    }

    fetchSubscription();
  }, [user, navigate]);

  const handleCancelSubscription = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_premium: false,
          premium_until: null,
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success("Subscription cancelled successfully");
      setSubscription({ is_premium: false, premium_until: null });
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      toast.error("Failed to cancel subscription. Please contact support.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container max-w-4xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
          <div className="space-y-6">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isPremiumActive = subscription?.is_premium && 
    (!subscription.premium_until || new Date(subscription.premium_until) > new Date());

  const expiryDate = subscription?.premium_until 
    ? new Date(subscription.premium_until)
    : null;

  const daysRemaining = expiryDate 
    ? Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container max-w-4xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
          <p className="text-muted-foreground">
            Manage your Ignitia subscription and billing
          </p>
        </div>

        {/* Current Status Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {isPremiumActive ? (
                    <>
                      <Crown className="h-5 w-5 text-primary" />
                      Premium Subscription
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-5 w-5" />
                      Free Plan
                    </>
                  )}
                </CardTitle>
                <CardDescription className="mt-2">
                  {isPremiumActive 
                    ? "You have full access to all premium features"
                    : "Upgrade to access exclusive programs, resources, and mentorship"
                  }
                </CardDescription>
              </div>
              <Badge variant={isPremiumActive ? "default" : "secondary"}>
                {isPremiumActive ? "Active" : "Free"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {isPremiumActive && expiryDate && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <CalendarDays className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Next billing date</p>
                  <p className="text-sm text-muted-foreground">
                    {format(expiryDate, "MMMM d, yyyy")}
                    {daysRemaining > 0 && (
                      <span className="ml-2">({daysRemaining} days remaining)</span>
                    )}
                  </p>
                </div>
              </div>
            )}

            {isPremiumActive && daysRemaining <= 7 && daysRemaining > 0 && (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Subscription expiring soon</p>
                  <p className="text-sm text-muted-foreground">
                    Your subscription will expire in {daysRemaining} days. Renew now to maintain access.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {!isPremiumActive ? (
                <Button asChild>
                  <Link to="/subscription">
                    Upgrade to Premium
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline">
                    <Link to="/subscription">Change Plan</Link>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive">Cancel Subscription</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to cancel your subscription? You will lose access to:
                          <ul className="mt-2 ml-4 list-disc space-y-1">
                            <li>Exclusive programs and accelerators</li>
                            <li>Premium resources and toolkits</li>
                            <li>Priority mentorship opportunities</li>
                            <li>Networking events and community access</li>
                          </ul>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep subscription</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={handleCancelSubscription}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Cancel subscription
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Features Card */}
        <Card>
          <CardHeader>
            <CardTitle>Your Benefits</CardTitle>
            <CardDescription>
              {isPremiumActive 
                ? "Here's what you have access to with your premium subscription"
                : "Unlock these benefits by upgrading to premium"
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Access to all premium programs",
                "Exclusive resources and toolkits",
                "Priority mentorship sessions",
                "Networking events",
                "Community forum access",
                "Industry insights and reports",
              ].map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className={`mt-0.5 rounded-full p-1 ${isPremiumActive ? 'bg-primary/20' : 'bg-muted'}`}>
                    <div className={`h-2 w-2 rounded-full ${isPremiumActive ? 'bg-primary' : 'bg-muted-foreground'}`} />
                  </div>
                  <span className={`text-sm ${!isPremiumActive && 'text-muted-foreground'}`}>
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Back to Dashboard */}
        <div className="mt-8 text-center">
          <Button asChild variant="ghost">
            <Link to="/dashboard">← Back to Dashboard</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SubscriptionManagement;
