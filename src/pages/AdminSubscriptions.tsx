import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Search, Calendar, Crown, UserX, Clock, Filter, ArrowLeft, Download, BarChart3 } from "lucide-react";
import { format } from "date-fns";

interface Subscription {
  id: string;
  email: string | null;
  full_name: string | null;
  is_premium: boolean;
  premium_until: string | null;
  created_at: string;
}

type FilterStatus = 'all' | 'active' | 'expired' | 'expiring-soon';

const AdminSubscriptions = () => {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [extendUserId, setExtendUserId] = useState<string | null>(null);
  const [extendMonths, setExtendMonths] = useState("1");

  useEffect(() => {
    document.title = "Admin - Subscriptions - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !isAdmin) {
      navigate("/dashboard");
      toast.error("Access denied");
    }
  }, [isAdmin, checking, navigate]);

  useEffect(() => {
    if (!user || !isAdmin) return;

    async function fetchSubscriptions() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, email, full_name, is_premium, premium_until, created_at')
          .order('created_at', { ascending: false });

        if (error) throw error;

        setSubscriptions(data || []);
        setFilteredSubscriptions(data || []);
      } catch (error) {
        console.error('Failed to fetch subscriptions:', error);
        toast.error("Failed to load subscriptions");
      } finally {
        setLoading(false);
      }
    }

    fetchSubscriptions();
  }, [user, isAdmin]);

  useEffect(() => {
    let filtered = subscriptions;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(sub => 
        sub.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);

    filtered = filtered.filter(sub => {
      const expiryDate = sub.premium_until ? new Date(sub.premium_until) : null;
      const isActive = sub.is_premium && (!expiryDate || expiryDate > now);
      const isExpiringSoon = sub.is_premium && expiryDate && expiryDate <= sevenDaysFromNow && expiryDate > now;
      const isExpired = sub.is_premium && expiryDate && expiryDate <= now;

      switch (filterStatus) {
        case 'active':
          return isActive && !isExpiringSoon;
        case 'expired':
          return !sub.is_premium || isExpired;
        case 'expiring-soon':
          return isExpiringSoon;
        default:
          return true;
      }
    });

    setFilteredSubscriptions(filtered);
  }, [searchQuery, filterStatus, subscriptions]);

  const handleCancelSubscription = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_premium: false,
          premium_until: null,
        })
        .eq('id', userId);

      if (error) throw error;

      toast.success("Subscription cancelled successfully");
      
      // Refresh subscriptions
      setSubscriptions(prev => 
        prev.map(sub => 
          sub.id === userId 
            ? { ...sub, is_premium: false, premium_until: null }
            : sub
        )
      );
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      toast.error("Failed to cancel subscription");
    }
  };

  const handleExtendSubscription = async () => {
    if (!extendUserId) return;

    try {
      const subscription = subscriptions.find(s => s.id === extendUserId);
      if (!subscription) return;

      const currentExpiry = subscription.premium_until 
        ? new Date(subscription.premium_until)
        : new Date();
      
      // If subscription is expired, start from today
      const startDate = currentExpiry > new Date() ? currentExpiry : new Date();
      
      const newExpiry = new Date(startDate);
      newExpiry.setMonth(newExpiry.getMonth() + parseInt(extendMonths));

      const { error } = await supabase
        .from('profiles')
        .update({
          is_premium: true,
          premium_until: newExpiry.toISOString(),
        })
        .eq('id', extendUserId);

      if (error) throw error;

      toast.success(`Subscription extended by ${extendMonths} month(s)`);
      
      // Refresh subscriptions
      setSubscriptions(prev => 
        prev.map(sub => 
          sub.id === extendUserId 
            ? { ...sub, is_premium: true, premium_until: newExpiry.toISOString() }
            : sub
        )
      );
      
      setExtendUserId(null);
      setExtendMonths("1");
    } catch (error) {
      console.error('Failed to extend subscription:', error);
      toast.error("Failed to extend subscription");
    }
  };

  const exportSubscriptionsCSV = () => {
    const csvContent = [
      ["User", "Email", "Status", "Expiry Date", "Joined"],
      ...filteredSubscriptions.map(sub => [
        sub.full_name || 'Unknown',
        sub.email || 'N/A',
        getSubscriptionStatus(sub).label,
        sub.premium_until ? format(new Date(sub.premium_until), "MMM d, yyyy") : '—',
        format(new Date(sub.created_at), "MMM d, yyyy")
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `subscriptions-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    toast.success("Subscriptions exported successfully");
  };

  const getSubscriptionStatus = (sub: Subscription): { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' } => {
    if (!sub.is_premium) {
      return { label: 'Free', variant: 'secondary' };
    }

    const expiryDate = sub.premium_until ? new Date(sub.premium_until) : null;
    if (!expiryDate) {
      return { label: 'Active', variant: 'default' };
    }

    const now = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(now.getDate() + 7);

    if (expiryDate <= now) {
      return { label: 'Expired', variant: 'destructive' };
    }

    if (expiryDate <= sevenDaysFromNow) {
      return { label: 'Expiring Soon', variant: 'outline' };
    }

    return { label: 'Active', variant: 'default' };
  };

  if (checking || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
          <Skeleton className="h-12 w-64 mb-8" />
          <Skeleton className="h-96 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const stats = {
    total: subscriptions.length,
    active: subscriptions.filter(s => {
      const expiryDate = s.premium_until ? new Date(s.premium_until) : null;
      return s.is_premium && (!expiryDate || expiryDate > new Date());
    }).length,
    expired: subscriptions.filter(s => {
      const expiryDate = s.premium_until ? new Date(s.premium_until) : null;
      return !s.is_premium || (expiryDate && expiryDate <= new Date());
    }).length,
    expiringSoon: subscriptions.filter(s => {
      const expiryDate = s.premium_until ? new Date(s.premium_until) : null;
      if (!expiryDate || !s.is_premium) return false;
      const now = new Date();
      const sevenDaysFromNow = new Date();
      sevenDaysFromNow.setDate(now.getDate() + 7);
      return expiryDate <= sevenDaysFromNow && expiryDate > now;
    }).length,
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/admin")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Admin
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/admin/analytics")}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Subscription Management</h1>
              <p className="text-muted-foreground">
                View and manage all user subscriptions
              </p>
            </div>
            <Button onClick={exportSubscriptionsCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Premium</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expiring Soon</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.expiringSoon}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expired/Free</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-muted-foreground">{stats.expired}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={filterStatus} onValueChange={(value) => setFilterStatus(value as FilterStatus)}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expiring-soon">Expiring Soon</SelectItem>
                  <SelectItem value="expired">Expired/Free</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Subscriptions Table */}
        <Card>
          <CardHeader>
            <CardTitle>Subscriptions ({filteredSubscriptions.length})</CardTitle>
            <CardDescription>
              All user subscriptions and their current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No subscriptions found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSubscriptions.map((sub) => {
                      const status = getSubscriptionStatus(sub);
                      return (
                        <TableRow key={sub.id}>
                          <TableCell className="font-medium">
                            {sub.full_name || 'Unknown'}
                          </TableCell>
                          <TableCell>{sub.email || 'N/A'}</TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </TableCell>
                          <TableCell>
                            {sub.premium_until ? (
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                {format(new Date(sub.premium_until), "MMM d, yyyy")}
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(sub.created_at), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Dialog open={extendUserId === sub.id} onOpenChange={(open) => !open && setExtendUserId(null)}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setExtendUserId(sub.id)}
                                  >
                                    <Clock className="h-4 w-4 mr-1" />
                                    Extend
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Extend Subscription</DialogTitle>
                                    <DialogDescription>
                                      Extend {sub.full_name || sub.email}'s subscription
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="months">Extend by (months)</Label>
                                      <Input
                                        id="months"
                                        type="number"
                                        min="1"
                                        max="24"
                                        value={extendMonths}
                                        onChange={(e) => setExtendMonths(e.target.value)}
                                      />
                                    </div>
                                  </div>
                                  <DialogFooter>
                                    <Button variant="outline" onClick={() => setExtendUserId(null)}>
                                      Cancel
                                    </Button>
                                    <Button onClick={handleExtendSubscription}>
                                      Extend Subscription
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>

                              {sub.is_premium && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button variant="destructive" size="sm">
                                      <UserX className="h-4 w-4 mr-1" />
                                      Cancel
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Cancel subscription?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will immediately cancel {sub.full_name || sub.email}'s premium subscription and remove their access to premium features.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Keep subscription</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleCancelSubscription(sub.id)}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      >
                                        Cancel subscription
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default AdminSubscriptions;
