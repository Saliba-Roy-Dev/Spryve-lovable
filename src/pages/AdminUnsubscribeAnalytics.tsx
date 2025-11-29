import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { TrendingDown, Users, CalendarDays, MessageSquare } from "lucide-react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface UnsubscribeRecord {
  id: string;
  email: string;
  user_id: string | null;
  reason: string | null;
  feedback: string | null;
  unsubscribed_at: string;
}

interface ReasonStats {
  reason: string;
  count: number;
}

interface TrendData {
  date: string;
  count: number;
}

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', '#8884d8', '#82ca9d', '#ffc658'];

const AdminUnsubscribeAnalytics = () => {
  const [unsubscribes, setUnsubscribes] = useState<UnsubscribeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30");
  const [totalUnsubscribes, setTotalUnsubscribes] = useState(0);
  const [reasonStats, setReasonStats] = useState<ReasonStats[]>([]);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [totalSubscribers, setTotalSubscribers] = useState(0);

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const daysAgo = parseInt(dateRange);
      const startDate = startOfDay(subDays(new Date(), daysAgo));

      // Fetch unsubscribe records
      const { data: unsubscribeData, error: unsubError } = await supabase
        .from('newsletter_unsubscribes')
        .select('*')
        .gte('unsubscribed_at', startDate.toISOString())
        .order('unsubscribed_at', { ascending: false });

      if (unsubError) throw unsubError;

      setUnsubscribes(unsubscribeData || []);
      setTotalUnsubscribes(unsubscribeData?.length || 0);

      // Calculate reason stats
      const reasonCounts: Record<string, number> = {};
      unsubscribeData?.forEach(record => {
        const reason = record.reason || 'No reason provided';
        reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
      });

      const stats = Object.entries(reasonCounts)
        .map(([reason, count]) => ({ reason, count }))
        .sort((a, b) => b.count - a.count);
      
      setReasonStats(stats);

      // Calculate trend data
      const trendMap: Record<string, number> = {};
      unsubscribeData?.forEach(record => {
        const date = format(new Date(record.unsubscribed_at), 'MMM dd');
        trendMap[date] = (trendMap[date] || 0) + 1;
      });

      const trend = Object.entries(trendMap)
        .map(([date, count]) => ({ date, count }))
        .reverse();
      
      setTrendData(trend);

      // Fetch current subscriber count
      const { count, error: countError } = await supabase
        .from('newsletter_subscribers')
        .select('*', { count: 'exact', head: true });

      if (countError) throw countError;
      setTotalSubscribers(count || 0);

    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const unsubscribeRate = totalSubscribers > 0 
    ? ((totalUnsubscribes / (totalSubscribers + totalUnsubscribes)) * 100).toFixed(2)
    : "0.00";

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Unsubscribe Analytics</h1>
            <p className="text-muted-foreground">
              Track newsletter unsubscribe rates, reasons, and trends
            </p>
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Unsubscribes</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUnsubscribes}</div>
              <p className="text-xs text-muted-foreground">
                In the last {dateRange} days
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unsubscribe Rate</CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unsubscribeRate}%</div>
              <p className="text-xs text-muted-foreground">
                Of total subscribers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Subscribers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSubscribers}</div>
              <p className="text-xs text-muted-foreground">
                Active subscribers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">With Feedback</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {unsubscribes.filter(u => u.feedback).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Users provided feedback
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Unsubscribe Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Unsubscribe Trend</CardTitle>
              <CardDescription>Daily unsubscribes over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" name="Unsubscribes" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Reasons Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Unsubscribe Reasons</CardTitle>
              <CardDescription>Distribution of reasons provided</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={reasonStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ reason, percent }) => `${reason}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {reasonStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Reasons Bar Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Top Unsubscribe Reasons</CardTitle>
            <CardDescription>Most common reasons for unsubscribing</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reasonStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="reason" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="hsl(var(--primary))" name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Unsubscribes with Feedback */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Unsubscribes with Feedback</CardTitle>
            <CardDescription>Latest user feedback on unsubscribes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {unsubscribes
                .filter(u => u.feedback)
                .slice(0, 10)
                .map((record) => (
                  <div key={record.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{record.email}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(record.unsubscribed_at), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                      {record.reason && (
                        <Badge variant="outline">{record.reason}</Badge>
                      )}
                    </div>
                    {record.feedback && (
                      <p className="text-sm text-muted-foreground mt-2">
                        "{record.feedback}"
                      </p>
                    )}
                  </div>
                ))}
              {unsubscribes.filter(u => u.feedback).length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No feedback available for the selected period
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default AdminUnsubscribeAnalytics;
