import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, TrendingUp, Users, DollarSign, UserMinus, Download } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

interface SubscriptionData {
  id: string;
  is_premium: boolean;
  premium_until: string | null;
  created_at: string;
}

interface MonthlyData {
  month: string;
  revenue: number;
  newSubscriptions: number;
  churnedSubscriptions: number;
  totalActive: number;
}

const SubscriptionAnalytics = () => {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<SubscriptionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);

  useEffect(() => {
    document.title = "Subscription Analytics - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !isAdmin) {
      navigate("/dashboard");
      toast.error("Access denied");
    }
  }, [isAdmin, checking, navigate]);

  useEffect(() => {
    if (!user || !isAdmin) return;

    async function fetchData() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, is_premium, premium_until, created_at')
          .order('created_at', { ascending: true });

        if (error) throw error;

        setSubscriptions(data || []);
        calculateMonthlyData(data || []);
      } catch (error) {
        console.error('Failed to fetch subscription data:', error);
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user, isAdmin]);

  const calculateMonthlyData = (data: SubscriptionData[]) => {
    const months: MonthlyData[] = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const newSubs = data.filter(sub => {
        const createdAt = new Date(sub.created_at);
        return sub.is_premium && createdAt >= monthStart && createdAt <= monthEnd;
      }).length;

      const churned = data.filter(sub => {
        if (!sub.premium_until) return false;
        const expiryDate = new Date(sub.premium_until);
        return expiryDate >= monthStart && expiryDate <= monthEnd && expiryDate < now;
      }).length;

      const activeAtMonthEnd = data.filter(sub => {
        if (!sub.is_premium) return false;
        if (!sub.premium_until) return true;
        const expiryDate = new Date(sub.premium_until);
        return expiryDate > monthEnd;
      }).length;

      // Assuming average of $10/month per subscription
      const revenue = newSubs * 10;

      months.push({
        month: format(monthDate, "MMM yyyy"),
        revenue,
        newSubscriptions: newSubs,
        churnedSubscriptions: churned,
        totalActive: activeAtMonthEnd,
      });
    }

    setMonthlyData(months);
  };

  const exportAnalyticsCSV = () => {
    const csvContent = [
      ["Month", "Revenue", "New Subscriptions", "Churned", "Total Active"],
      ...monthlyData.map(row => [
        row.month,
        row.revenue,
        row.newSubscriptions,
        row.churnedSubscriptions,
        row.totalActive
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `subscription-analytics-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    toast.success("Analytics exported successfully");
  };

  if (checking || loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(var(--header-h, 64px) + 3rem)' }}>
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

  const totalUsers = subscriptions.length;
  const activeSubscriptions = subscriptions.filter(s => {
    if (!s.is_premium) return false;
    if (!s.premium_until) return true;
    return new Date(s.premium_until) > new Date();
  }).length;
  
  const conversionRate = totalUsers > 0 ? ((activeSubscriptions / totalUsers) * 100).toFixed(1) : "0";
  
  const lastMonthChurned = monthlyData[monthlyData.length - 1]?.churnedSubscriptions || 0;
  const churnRate = activeSubscriptions > 0 ? ((lastMonthChurned / activeSubscriptions) * 100).toFixed(1) : "0";
  
  const totalRevenue = monthlyData.reduce((sum, month) => sum + month.revenue, 0);
  const mrr = monthlyData[monthlyData.length - 1]?.revenue || 0;

  const pieData = [
    { name: "Free Users", value: totalUsers - activeSubscriptions, color: "hsl(var(--muted))" },
    { name: "Premium Users", value: activeSubscriptions, color: "hsl(var(--primary))" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(var(--header-h, 64px) + 3rem)' }}>
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/admin/subscriptions")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Subscriptions
              </Button>
            </div>
            <h1 className="text-3xl font-bold">Subscription Analytics</h1>
            <p className="text-muted-foreground">
              Track revenue, conversions, and subscription metrics
            </p>
          </div>
          <Button onClick={exportAnalyticsCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export Analytics
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Monthly Recurring Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${mrr}</div>
              <p className="text-xs text-muted-foreground">Current month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{conversionRate}%</div>
              <p className="text-xs text-muted-foreground">Free to premium</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <UserMinus className="h-4 w-4" />
                Churn Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{churnRate}%</div>
              <p className="text-xs text-muted-foreground">Last month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue}</div>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Monthly revenue over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* User Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>User Distribution</CardTitle>
              <CardDescription>Free vs Premium users</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Subscription Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Subscription Activity</CardTitle>
              <CardDescription>New subscriptions vs churn</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="newSubscriptions" fill="hsl(var(--primary))" name="New" />
                  <Bar dataKey="churnedSubscriptions" fill="hsl(var(--destructive))" name="Churned" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Active Subscribers */}
          <Card>
            <CardHeader>
              <CardTitle>Active Subscribers</CardTitle>
              <CardDescription>Total active subscribers over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="totalActive" stroke="hsl(var(--chart-2))" strokeWidth={2} name="Active" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SubscriptionAnalytics;
