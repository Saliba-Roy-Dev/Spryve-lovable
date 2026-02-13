import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, CheckCircle2, AlertCircle, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface PendingPayment {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  provider_payment_id: string;
  reference: string;
  created_at: string;
  metadata: {
    plan_key?: string;
    months?: number;
  };
  user_email?: string;
  user_name?: string;
  is_premium?: boolean;
  premium_until?: string | null;
}

const PLAN_DURATIONS: Record<string, { months: number; label: string }> = {
  monthly: { months: 1, label: "+1 month" },
  quarterly: { months: 3, label: "+3 months" },
  yearly: { months: 12, label: "+12 months" },
};

export default function AdminPendingPayments() {
  const navigate = useNavigate();
  const { isAdmin, checking: adminLoading } = useIsAdmin();
  const [payments, setPayments] = useState<PendingPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PendingPayment | null>(null);
  const [activateTarget, setActivateTarget] = useState<PendingPayment | null>(null);
  const [extendTarget, setExtendTarget] = useState<PendingPayment | null>(null);

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate("/");
    }
  }, [isAdmin, adminLoading, navigate]);

  useEffect(() => {
    document.title = "Pending Purpl Payments - Admin | Spryve";
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchPendingPayments();
    }
  }, [isAdmin]);

  const fetchPendingPayments = async () => {
    setLoading(true);
    try {
      const { data: paymentsData, error: paymentsError } = await supabase
        .from("payments")
        .select("*")
        .eq("provider", "purpl")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (paymentsError) throw paymentsError;

      // Fetch user profiles for each payment
      const userIds = [...new Set(paymentsData?.map(p => p.user_id) || [])];
      
      let profilesData: any[] = [];
      if (userIds.length > 0) {
        const { data, error: profilesError } = await supabase
          .from("profiles")
          .select("id, email, full_name, is_premium, premium_until")
          .in("id", userIds);

        if (profilesError) throw profilesError;
        profilesData = data || [];
      }

      // Deduplicate: keep only the latest pending payment per user+reference combo
      const seen = new Map<string, boolean>();
      const deduped = (paymentsData || []).filter(payment => {
        const key = `${payment.user_id}_${payment.reference}`;
        if (seen.has(key)) return false;
        seen.set(key, true);
        return true;
      });

      const enrichedPayments = deduped.map(payment => {
        const profile = profilesData.find(p => p.id === payment.user_id);
        const metadata = payment.metadata as any || {};
        return {
          ...payment,
          metadata: {
            plan_key: metadata.plan_key,
            months: metadata.months,
          },
          user_email: profile?.email,
          user_name: profile?.full_name,
          is_premium: profile?.is_premium,
          premium_until: profile?.premium_until,
        };
      });

      setPayments(enrichedPayments as PendingPayment[]);
    } catch (error: any) {
      console.error("Error fetching pending payments:", error);
      toast.error(`Failed to load pending payments: ${error.message || "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  };

  const activatePayment = async (payment: PendingPayment) => {
    setProcessing(payment.id);
    try {
      const months = payment.metadata?.months || 1;
      const premiumUntil = new Date();
      premiumUntil.setMonth(premiumUntil.getMonth() + months);
      const now = new Date().toISOString();

      // 1. Update user profile to premium
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .update({
          is_premium: true,
          premium_until: premiumUntil.toISOString(),
        })
        .eq("id", payment.user_id)
        .select();

      if (profileError) {
        throw new Error(`Profile update failed: ${profileError.message}`);
      }
      if (!profileData || profileData.length === 0) {
        throw new Error("Profile update returned no rows — check RLS or user ID.");
      }

      // 2. Update payment status to completed
      const { data: paymentData, error: paymentError } = await supabase
        .from("payments")
        .update({
          status: "completed",
          paid_at: now,
        })
        .eq("id", payment.id)
        .select();

      if (paymentError) {
        throw new Error(`Payment update failed: ${paymentError.message}`);
      }
      if (!paymentData || paymentData.length === 0) {
        throw new Error("Payment update returned no rows — check RLS or payment ID.");
      }

      // 3. Idempotent receipt creation: check if receipt already exists
      const { data: existingReceipt } = await supabase
        .from("receipts")
        .select("id")
        .eq("payment_id", payment.id)
        .maybeSingle();

      if (existingReceipt) {
        console.log("Receipt already exists for payment:", payment.id);
      } else {
        const planNames: Record<string, string> = {
          monthly: "Monthly Premium",
          quarterly: "Quarterly Premium",
          yearly: "Annual Premium",
        };

        const { error: receiptError } = await supabase
          .from("receipts")
          .insert({
            user_id: payment.user_id,
            amount_cents: Math.round(payment.amount),
            currency: payment.currency || "USD",
            plan_name: planNames[payment.metadata?.plan_key || "monthly"] || "Premium Plan",
            provider: "purpl",
            provider_txn_id: payment.provider_payment_id || payment.reference,
            payment_id: payment.id,
            paid_at: now,
            interval: payment.metadata?.plan_key || "monthly",
            period_start: new Date().toISOString(),
            period_end: premiumUntil.toISOString(),
            extra: {
              activated_by: "admin_manual",
              activation_method: "admin_pending_payments_tool",
            },
          });

        if (receiptError) {
          console.error("Receipt creation error:", receiptError);
          throw new Error(`Receipt creation failed: ${receiptError.message}`);
        }
      }

      toast.success(`Successfully activated premium for ${payment.user_email || payment.user_id}`);

      // Remove from local state immediately
      setPayments(prev => prev.filter(p => p.id !== payment.id));
    } catch (error: any) {
      console.error("Error activating payment:", error);
      toast.error(error.message || "Failed to activate payment");
    } finally {
      setProcessing(null);
    }
  };

  const extendSubscription = async (payment: PendingPayment) => {
    setProcessing(payment.id);
    try {
      const planKey = payment.metadata?.plan_key || "monthly";
      const duration = PLAN_DURATIONS[planKey] || PLAN_DURATIONS.monthly;
      const now = new Date().toISOString();

      // Calculate new premium_until: extend from existing date if still in future
      const existingUntil = payment.premium_until ? new Date(payment.premium_until) : null;
      const baseDate = existingUntil && existingUntil > new Date() ? existingUntil : new Date();
      const newPremiumUntil = new Date(baseDate);
      newPremiumUntil.setMonth(newPremiumUntil.getMonth() + duration.months);

      // 1. Update profile premium_until
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .update({
          is_premium: true,
          premium_until: newPremiumUntil.toISOString(),
        })
        .eq("id", payment.user_id)
        .select();

      if (profileError) throw new Error(`Profile update failed: ${profileError.message}`);
      if (!profileData?.length) throw new Error("Profile update returned no rows — check RLS.");

      // 2. Update or insert subscription
      const { data: existingSub } = await supabase
        .from("subscriptions")
        .select("id")
        .eq("user_id", payment.user_id)
        .eq("status", "active")
        .maybeSingle();

      const planNames: Record<string, string> = {
        monthly: "Monthly Premium",
        quarterly: "Quarterly Premium",
        yearly: "Annual Premium",
      };

      if (existingSub) {
        await supabase
          .from("subscriptions")
          .update({
            next_billing_at: newPremiumUntil.toISOString(),
            plan_name: planNames[planKey] || "Premium Plan",
          })
          .eq("id", existingSub.id);
      } else {
        // Fetch plan_id
        const { data: planData } = await supabase
          .from("plans")
          .select("id")
          .eq("slug", planKey)
          .maybeSingle();

        await supabase.from("subscriptions").insert({
          user_id: payment.user_id,
          status: "active",
          plan_id: planData?.id || planKey,
          plan_name: planNames[planKey] || "Premium Plan",
          amount: payment.amount,
          interval: planKey,
          next_billing_at: newPremiumUntil.toISOString(),
        });
      }

      // 3. Mark payment as processed
      const { error: paymentError } = await supabase
        .from("payments")
        .update({ status: "completed", paid_at: now })
        .eq("id", payment.id)
        .select();

      if (paymentError) throw new Error(`Payment update failed: ${paymentError.message}`);

      // 4. Idempotent receipt
      const { data: existingReceipt } = await supabase
        .from("receipts")
        .select("id")
        .eq("payment_id", payment.id)
        .maybeSingle();

      if (!existingReceipt) {
        await supabase.from("receipts").insert({
          user_id: payment.user_id,
          amount_cents: Math.round(payment.amount),
          currency: payment.currency || "USD",
          plan_name: planNames[planKey] || "Premium Plan",
          provider: "purpl",
          provider_txn_id: payment.provider_payment_id || payment.reference,
          payment_id: payment.id,
          paid_at: now,
          interval: planKey,
          period_start: now,
          period_end: newPremiumUntil.toISOString(),
          extra: { activated_by: "admin_extend", previous_premium_until: payment.premium_until },
        });
      }

      toast.success(`Subscription extended ${duration.label} for ${payment.user_email || payment.user_id}`);
      setPayments(prev => prev.filter(p => p.id !== payment.id));
    } catch (error: any) {
      console.error("Error extending subscription:", error);
      toast.error(error.message || "Failed to extend subscription");
    } finally {
      setProcessing(null);
    }
  };

  const deletePayment = async (payment: PendingPayment) => {
    setProcessing(payment.id);
    try {
      const { data, error } = await supabase
        .from("payments")
        .delete()
        .eq("id", payment.id)
        .select();

      if (error) throw new Error(`Delete failed: ${error.message}`);
      if (!data?.length) throw new Error("Delete returned no rows — check RLS or payment ID.");

      toast.success(`Deleted pending payment for ${payment.user_email || payment.user_id}`);
      setDeleteTarget(null);
      setPayments(prev => prev.filter(p => p.id !== payment.id));
    } catch (error: any) {
      console.error("Error deleting payment:", error);
      toast.error(error.message || "Failed to delete payment");
    } finally {
      setProcessing(null);
    }
  };

  if (adminLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container mx-auto px-4 py-8 mt-16">
        <Card>
          <CardHeader>
            <CardTitle>Pending Purpl Payments</CardTitle>
            <CardDescription>
              Manually activate pending payments that were successfully processed by Purpl but not yet reflected in user accounts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {payments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-primary" />
                <p>No pending payments found. All payments are up to date!</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">
                          {payment.user_name || "N/A"}
                        </TableCell>
                        <TableCell>{payment.user_email}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {payment.metadata?.plan_key || "Unknown"} ({payment.metadata?.months || 1}mo)
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Intl.NumberFormat('en-US', { style: 'currency', currency: payment.currency || 'USD', minimumFractionDigits: 2 }).format(payment.amount / 100)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {payment.provider_payment_id?.substring(0, 20) || payment.reference?.substring(0, 20)}...
                        </TableCell>
                        <TableCell>
                          {new Date(payment.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {payment.is_premium ? (
                            <Badge variant="secondary" className="gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Already Premium
                            </Badge>
                          ) : (
                            <Badge variant="destructive">Free</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {payment.is_premium ? (
                                <Button
                                size="sm"
                                onClick={() => setExtendTarget(payment)}
                                disabled={processing === payment.id}
                              >
                                {processing === payment.id ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Extending...
                                  </>
                                ) : (
                                  `Extend ${PLAN_DURATIONS[payment.metadata?.plan_key || "monthly"]?.label || "+1 month"}`
                                )}
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => setActivateTarget(payment)}
                                disabled={processing === payment.id}
                              >
                                {processing === payment.id ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    Activating...
                                  </>
                                ) : (
                                  "Activate"
                                )}
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setDeleteTarget(payment)}
                              disabled={processing === payment.id}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            
            {payments.length > 0 && (
              <div className="mt-4 flex justify-end">
                <Card className="w-fit">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">Total Pending:</span>
                      <span className="text-2xl font-bold">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(payments.reduce((sum, payment) => sum + payment.amount, 0) / 100)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />

      {/* Activate Confirmation Dialog */}
      <AlertDialog open={activateTarget !== null} onOpenChange={(open) => !open && setActivateTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Activate Premium Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to activate premium for{" "}
              <strong>{activateTarget?.user_email}</strong>.
              <br />
              Plan: <strong>{activateTarget?.metadata?.plan_key || "monthly"}</strong> — Amount: <strong>{new Intl.NumberFormat('en-US', { style: 'currency', currency: activateTarget?.currency || 'USD', minimumFractionDigits: 2 }).format((activateTarget?.amount || 0) / 100)}</strong>
              <br />
              This will grant premium access and create a receipt. Please verify the payment was actually received before proceeding.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => activateTarget && activatePayment(activateTarget)}>
              Confirm Activation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Extend Confirmation Dialog */}
      <AlertDialog open={extendTarget !== null} onOpenChange={(open) => !open && setExtendTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Extend Premium Subscription?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to extend premium for{" "}
              <strong>{extendTarget?.user_email}</strong> by{" "}
              <strong>{PLAN_DURATIONS[extendTarget?.metadata?.plan_key || "monthly"]?.label || "+1 month"}</strong>.
              <br />
              Current expiry: <strong>{extendTarget?.premium_until ? new Date(extendTarget.premium_until).toLocaleDateString() : "N/A"}</strong>
              <br />
              Please verify the payment was actually received before proceeding.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => extendTarget && extendSubscription(extendTarget)}>
              Confirm Extension
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Pending Payment?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this pending payment for{" "}
              <strong>{deleteTarget?.user_email}</strong>? This action cannot be undone.
              The payment will be permanently removed from the pending list.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deletePayment(deleteTarget)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Payment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
