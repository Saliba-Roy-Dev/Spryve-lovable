import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminRole } from "@/hooks/useAdminRole";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Clock, User, FileText, Filter, X } from "lucide-react";
import AdminGuard from "@/routes/AdminGuard";
import { format } from "date-fns";
import { AuditAction } from "@/lib/audit";

interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  subject_type: string;
  subject_id: string;
  metadata: any;
  created_at: string;
  actor_email?: string;
}

const ACTION_LABELS: Record<string, string> = {
  admin_added: 'Admin Added',
  admin_removed: 'Admin Removed',
  admin_role_changed: 'Role Changed',
  settings_updated: 'Settings Updated',
  content_created: 'Content Created',
  content_updated: 'Content Updated',
  content_deleted: 'Content Deleted',
  payment_verified: 'Payment Verified',
  subscription_modified: 'Subscription Modified',
};

const AdminAuditLog = () => {
  const { permissions, checking } = useAdminRole();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [userFilter, setUserFilter] = useState<string>("");
  const [dateFromFilter, setDateFromFilter] = useState<string>("");
  const [dateToFilter, setDateToFilter] = useState<string>("");

  useEffect(() => {
    document.title = "Audit Log - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !permissions.canViewAuditLog) {
      navigate("/dashboard");
      toast.error("Access denied - Audit log viewing requires Super Admin permissions");
    }
  }, [permissions.canViewAuditLog, checking, navigate]);

  useEffect(() => {
    if (permissions.canViewAuditLog) {
      fetchLogs();
    }
  }, [permissions.canViewAuditLog]);

  useEffect(() => {
    applyFilters();
  }, [logs, actionFilter, userFilter, dateFromFilter, dateToFilter]);

  async function fetchLogs() {
    try {
      setLoading(true);
      
      const { data: logsData, error } = await supabase
        .from("activity_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);

      if (error) throw error;

      if (logsData && logsData.length > 0) {
        const actorIds = [...new Set(logsData.map(l => l.actor))];
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, email")
          .in("id", actorIds);

        const logsWithEmails = logsData.map(log => ({
          ...log,
          actor_email: profilesData?.find(p => p.id === log.actor)?.email || "Unknown"
        }));

        setLogs(logsWithEmails);
      } else {
        setLogs([]);
      }
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
      toast.error("Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }

  function applyFilters() {
    let filtered = [...logs];

    if (actionFilter !== "all") {
      filtered = filtered.filter(log => log.action === actionFilter);
    }

    if (userFilter) {
      const searchTerm = userFilter.toLowerCase();
      filtered = filtered.filter(log => 
        log.actor_email?.toLowerCase().includes(searchTerm) ||
        log.actor.toLowerCase().includes(searchTerm)
      );
    }

    if (dateFromFilter) {
      const fromDate = new Date(dateFromFilter);
      filtered = filtered.filter(log => new Date(log.created_at) >= fromDate);
    }

    if (dateToFilter) {
      const toDate = new Date(dateToFilter);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(log => new Date(log.created_at) <= toDate);
    }

    setFilteredLogs(filtered);
  }

  function clearFilters() {
    setActionFilter("all");
    setUserFilter("");
    setDateFromFilter("");
    setDateToFilter("");
  }

  function getActionBadgeVariant(action: string): "default" | "secondary" | "destructive" | "outline" {
    if (action.includes('removed') || action.includes('deleted')) return 'destructive';
    if (action.includes('updated') || action.includes('changed')) return 'secondary';
    if (action.includes('added') || action.includes('created')) return 'default';
    return 'outline';
  }

  const hasActiveFilters = actionFilter !== "all" || userFilter || dateFromFilter || dateToFilter;

  if (checking || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 container py-8" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
          <Skeleton className="h-12 w-64 mb-6" />
          <Skeleton className="h-96 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <Navigation />
        
        <main className="flex-1 container py-8 space-y-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
              <p className="text-muted-foreground">
                Complete history of admin actions and system changes
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
              <CardDescription>
                Filter audit logs by action type, user, or date range
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Action Type</label>
                  <Select value={actionFilter} onValueChange={setActionFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All actions" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border border-border z-50">
                      <SelectItem value="all">All Actions</SelectItem>
                      {Object.entries(ACTION_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">User</label>
                  <Input
                    placeholder="Search by email..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">From Date</label>
                  <Input
                    type="date"
                    value={dateFromFilter}
                    onChange={(e) => setDateFromFilter(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">To Date</label>
                  <Input
                    type="date"
                    value={dateToFilter}
                    onChange={(e) => setDateToFilter(e.target.value)}
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredLogs.length} of {logs.length} logs
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearFilters}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Activity Log
              </CardTitle>
              <CardDescription>
                {filteredLogs.length} {filteredLogs.length === 1 ? 'entry' : 'entries'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredLogs.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No audit log entries found
                </p>
              ) : (
                <div className="space-y-4">
                  {filteredLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex-shrink-0 mt-1">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant={getActionBadgeVariant(log.action)}>
                                {ACTION_LABELS[log.action] || log.action}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {log.subject_type}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">{log.actor_email}</span>
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground whitespace-nowrap">
                            {format(new Date(log.created_at), 'MMM dd, yyyy HH:mm')}
                          </span>
                        </div>
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <div className="text-sm text-muted-foreground bg-muted/50 rounded p-2 mt-2">
                            <pre className="whitespace-pre-wrap break-words">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </main>

        <Footer />
      </div>
    </AdminGuard>
  );
};

export default AdminAuditLog;
