import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface CurrentSubscription {
  /** Source: 'subscription' if from subscriptions table, 'profile' if inferred from profiles */
  source: "subscription" | "profile";
  planId: string | null;
  planName: string;
  planSlug: string | null;
  interval: string | null;
  status: string;
  amount: number | null;
  nextBillingAt: string | null;
  premiumUntil: string | null;
}

export function useCurrentSubscription() {
  const { user } = useAuth();
  const [current, setCurrent] = useState<CurrentSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function fetch() {
      if (!user) {
        if (mounted) {
          setCurrent(null);
          setLoading(false);
        }
        return;
      }

      try {
        // 1. Check subscriptions table for active/trialing
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("id, plan_id, plan_name, interval, status, amount, next_billing_at")
          .eq("user_id", user.id)
          .in("status", ["active", "trialing"])
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (sub) {
          // Resolve plan slug
          let planSlug: string | null = null;
          if (sub.plan_id) {
            const { data: plan } = await supabase
              .from("plans")
              .select("slug")
              .eq("id", sub.plan_id)
              .maybeSingle();
            planSlug = plan?.slug ?? null;
          }

          if (mounted) {
            setCurrent({
              source: "subscription",
              planId: sub.plan_id,
              planName: sub.plan_name,
              planSlug,
              interval: sub.interval,
              status: sub.status,
              amount: sub.amount,
              nextBillingAt: sub.next_billing_at,
              premiumUntil: null,
            });
            setLoading(false);
          }
          return;
        }

        // 2. Fallback to profiles premium flag
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_premium, premium_until")
          .eq("id", user.id)
          .maybeSingle();

        if (profile?.is_premium) {
          const premiumUntil = profile.premium_until;
          const isActive = premiumUntil
            ? new Date(premiumUntil) > new Date()
            : true;

          if (isActive) {
            // Try to infer plan from latest payment
            const { data: latestPayment } = await supabase
              .from("payments")
              .select("metadata, plan_id")
              .eq("user_id", user.id)
              .eq("status", "paid")
              .order("paid_at", { ascending: false })
              .limit(1)
              .maybeSingle();

            let planSlug: string | null = null;
            let planName = "Premium (Legacy)";

            if (latestPayment?.plan_id) {
              const { data: plan } = await supabase
                .from("plans")
                .select("slug, name")
                .eq("id", latestPayment.plan_id)
                .maybeSingle();
              if (plan) {
                planSlug = plan.slug;
                planName = plan.name;
              }
            } else if (latestPayment?.metadata) {
              const meta = latestPayment.metadata as Record<string, unknown>;
              if (meta?.plan_key) {
                planSlug = meta.plan_key as string;
                planName =
                  planSlug === "monthly"
                    ? "Monthly Plan"
                    : planSlug === "quarterly"
                    ? "Quarterly Plan"
                    : planSlug === "yearly"
                    ? "Yearly Plan"
                    : "Premium";
              }
            }

            if (mounted) {
              setCurrent({
                source: "profile",
                planId: latestPayment?.plan_id ?? null,
                planName,
                planSlug,
                interval: planSlug === "monthly" ? "month" : planSlug === "quarterly" ? "quarter" : planSlug === "yearly" ? "year" : null,
                status: "active",
                amount: null,
                nextBillingAt: null,
                premiumUntil: premiumUntil,
              });
              setLoading(false);
            }
            return;
          }
        }

        // 3. No active plan
        if (mounted) {
          setCurrent(null);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch current subscription:", err);
        if (mounted) {
          setCurrent(null);
          setLoading(false);
        }
      }
    }

    setLoading(true);
    fetch();
    return () => {
      mounted = false;
    };
  }, [user]);

  return { current, loading };
}
