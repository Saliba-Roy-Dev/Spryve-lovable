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
}

export default function AdminPendingPayments() {
  const navigate = useNavigate();
  const { isAdmin, checking: adminLoading } = useIsAdmin();
  const [payments, setPayments] = useState<PendingPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PendingPayment | null>(null);

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate("/");
    }
  }, [isAdmin, adminLoading, navigate]);

  useEffect(() => {
    document.title = "Pending Purpl Payments - Admin | Ignitia";
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchPendingPayments();
    }
  }, [isAdmin]);

  const fetchPendingPayments = async () => {
    setLoading(true);
    try {
      // Fetch pending Purpl payments
      const { data: paymentsData, error: paymentsError } = await supabase
        .from("payments")
        .select("*")
        .eq("provider", "purpl")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (paymentsError) throw paymentsError;

      // Fetch user profiles for each payment
      const userIds = [...new Set(paymentsData?.map(p => p.user_id) || [])];
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("id, email, full_name, is_premium")
        .in("id", userIds);

      if (profilesError) throw profilesError;

      // Merge payment and profile data
      const enrichedPayments = paymentsData?.map(payment => {
        const profile = profilesData?.find(p => p.id === payment.user_id);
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
        };
      }) || [];

      setPayments(enrichedPayments as PendingPayment[]);
    } catch (error) {
      console.error("Error fetching pending payments:", error);
      toast.error("Failed to load pending payments");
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

      // Update user profile to premium
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          is_premium: true,
          premium_until: premiumUntil.toISOString(),
        })
        .eq("id", payment.user_id);

      if (profileError) throw profileError;

      // Update payment status to completed
      const { error: paymentError } = await supabase
        .from("payments")
        .update({
          status: "completed",
          paid_at: now,
        })
        .eq("id", payment.id);

      if (paymentError) throw paymentError;

      // Create receipt for the manual activation
      const planNames: Record<string, string> = {
        monthly: "Monthly Premium",
        quarterly: "Quarterly Premium",
        yearly: "Annual Premium",
      };

      const periodStart = new Date();
      const periodEnd = new Date(premiumUntil);

      const { error: receiptError } = await supabase
        .from("receipts")
        .insert({
          user_id: payment.user_id,
          amount_cents: Math.round(payment.amount * 100),
          currency: payment.currency,
          plan_name: planNames[payment.metadata?.plan_key || "monthly"] || "Premium Plan",
          provider: "purpl",
          provider_txn_id: payment.provider_payment_id || payment.reference,
          payment_id: payment.id,
          paid_at: now,
          interval: payment.metadata?.plan_key || "monthly",
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          extra: {
            activated_by: "admin_manual",
            activation_method: "admin_pending_payments_tool",
          },
        });

      if (receiptError) {
        console.error("Failed to create receipt:", receiptError);
        // Don't fail the whole operation if receipt creation fails
        toast.warning("Payment activated but receipt creation failed");
      } else {
        toast.success(`Successfully activated premium for ${payment.user_email} with receipt`);
      }
      
      // Refresh the list
      await fetchPendingPayments();
    } catch (error) {
      console.error("Error activating payment:", error);
      toast.error("Failed to activate payment");
    } finally {
      setProcessing(null);
    }
  };

  const deletePayment = async (payment: PendingPayment) => {
    try {
      const { error } = await supabase
        .from("payments")
        .delete()
        .eq("id", payment.id);

      if (error) throw error;

      toast.success(`Successfully deleted pending payment for ${payment.user_email}`);
      setDeleteTarget(null);
      
      // Refresh the list
      await fetchPendingPayments();
    } catch (error) {
      console.error("Error deleting payment:", error);
      toast.error("Failed to delete payment");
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
                          {payment.currency === 'USD' ? '$' : payment.currency}{' '}
                          {(payment.amount / 100).toFixed(2)}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {payment.provider_payment_id?.substring(0, 20)}...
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
                            <Button
                              size="sm"
                              onClick={() => activatePayment(payment)}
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
                        ${(payments.reduce((sum, payment) => sum + payment.amount, 0) / 100).toFixed(2)}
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
