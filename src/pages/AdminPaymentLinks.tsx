import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Home, Loader2, Link as LinkIcon } from "lucide-react";
import AdminGuard from "@/routes/AdminGuard";

type Row = {
  order_id: string;
  user_id: string;
  user_name: string | null;
  user_email: string | null;
  plan_key: "monthly" | "quarterly" | "yearly" | string;
  created_at: string;
};

function AdminPaymentLinksContent() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchOrder, setSearchOrder] = useState("");
  const [filterPlan, setFilterPlan] = useState<"all" | "monthly" | "quarterly" | "yearly">("all");

  async function fetchRows() {
    setLoading(true);
    
    try {
      // Refresh session to ensure we have a valid token
      const { data: { session }, error: sessionError } = await supabase.auth.refreshSession();
      if (sessionError || !session) {
        alert("Session expired. Please sign in again.");
        setLoading(false);
        return;
      }

      const url = new URL("https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/admin-payment-links");
      url.searchParams.set("limit", "200");
      if (searchOrder) url.searchParams.set("orderId", searchOrder);
      if (filterPlan && filterPlan !== "all") url.searchParams.set("planKey", filterPlan);

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("Edge function error:", errorText);
        alert(`Error: ${res.status} - ${errorText}`);
        setLoading(false);
        return;
      }

      const data = await res.json();
      setRows(data?.rows || []);
    } catch (err) {
      console.error("Fetch error:", err);
      alert(`Error: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRows();
  }, []);

  const hasData = rows.length > 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Payment Links</h1>
          <p className="text-sm text-muted-foreground mt-1">
            View local order mappings (read-only, no Purpl changes)
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/admin" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Admin Home
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Filter & Search
          </CardTitle>
          <CardDescription>
            Search by Order ID or filter by plan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              value={searchOrder}
              onChange={(e) => setSearchOrder(e.target.value)}
              placeholder="Filter by Order ID"
              className="w-72"
            />
            
            <Select value={filterPlan} onValueChange={(v) => setFilterPlan(v as any)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All plans" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All plans</SelectItem>
                <SelectItem value="monthly">Monthly ($15)</SelectItem>
                <SelectItem value="quarterly">Quarterly ($40)</SelectItem>
                <SelectItem value="yearly">Yearly ($150)</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={fetchRows}
              disabled={loading}
              className="gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading...
                </>
              ) : (
                "Refresh"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Links ({rows.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {!hasData ? (
            <div className="text-center py-8 text-muted-foreground">
              No payment links found.
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.order_id}>
                      <TableCell className="font-mono text-xs">
                        {r.order_id}
                      </TableCell>
                      <TableCell>
                        {r.user_name || (
                          <span className="text-muted-foreground text-xs font-mono">
                            {r.user_id.slice(0, 8)}...
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {r.user_email || <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell>
                        <span className="capitalize px-2 py-1 rounded-md bg-primary/10 text-primary text-xs font-medium">
                          {r.plan_key}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(r.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminPaymentLinks() {
  return (
    <AdminGuard>
      <AdminPaymentLinksContent />
    </AdminGuard>
  );
}
