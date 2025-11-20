import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Download, Users, Eye, Clock, TrendingUp, Activity, ArrowRight, Trash2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { format, subDays, startOfDay, isAfter, isBefore } from "date-fns";
import AdminGuard from "@/routes/AdminGuard";
import { analyzeUserJourneys } from "@/lib/journey-analyzer";
import { analyzeFunnel, analyzeClickHeatmap } from "@/lib/funnel-analyzer";
import { ConversionFunnel } from "@/components/analytics/ConversionFunnel";
import { ClickHeatmap } from "@/components/analytics/ClickHeatmap";
import { DateRangePicker } from "@/components/analytics/DateRangePicker";
import { ActiveUsersWidget } from "@/components/analytics/ActiveUsersWidget";
import { BounceRateWidget } from "@/components/analytics/BounceRateWidget";
import { UserSegmentComparison } from "@/components/analytics/UserSegmentComparison";
import { EngagementMetrics } from "@/components/analytics/EngagementMetrics";
import { DateRange } from "react-day-picker";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

interface PageStat {
  page_path: string;
  views: number;
  unique_users: number;
  avg_duration_ms: number;
}

interface ClickStat {
  element_id: string;
  clicks: number;
  unique_users: number;
}

interface DailyStat {
  date: string;
  views: number;
}

interface JourneyStep {
  from: string;
  to: string;
  count: number;
}

interface Journey {
  path: string[];
  count: number;
  users: Set<string>;
}

interface FunnelStage {
  stage: string;
  users: number;
  dropoffCount: number;
  dropoffRate: number;
  conversionRate: number;
}

interface HeatmapData {
  elementId: string;
  count: number;
  uniqueUsers: number;
  pages: string[];
}

// Helper function to format duration
const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const mins = Math.round(seconds / 60);
    return `${mins}min`;
  } else {
    const hours = Math.round(seconds / 3600);
    return `${hours}h`;
  }
};

const AdminAnalytics = () => {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [totalPageViews, setTotalPageViews] = useState(0);
  const [avgSessionDuration, setAvgSessionDuration] = useState(0);
  const [bounceRate, setBounceRate] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [bouncedSessions, setBouncedSessions] = useState(0);
  const [avgPagesPerSession, setAvgPagesPerSession] = useState(0);
  const [avgClicksPerSession, setAvgClicksPerSession] = useState(0);
  const [avgTimeOnPage, setAvgTimeOnPage] = useState(0);
  const [returningVisitorRate, setReturningVisitorRate] = useState(0);
  const [interactionRate, setInteractionRate] = useState(0);
  const [freeUserMetrics, setFreeUserMetrics] = useState({
    users: 0,
    sessions: 0,
    pageViews: 0,
    avgSessionDuration: 0,
    avgPagesPerSession: 0,
    clicks: 0,
  });
  const [premiumUserMetrics, setPremiumUserMetrics] = useState({
    users: 0,
    sessions: 0,
    pageViews: 0,
    avgSessionDuration: 0,
    avgPagesPerSession: 0,
    clicks: 0,
  });
  
  const [pageStats, setPageStats] = useState<PageStat[]>([]);
  const [clickStats, setClickStats] = useState<ClickStat[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStat[]>([]);
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [transitions, setTransitions] = useState<JourneyStep[]>([]);
  const [funnelData, setFunnelData] = useState<FunnelStage[]>([]);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [realtimeEvents, setRealtimeEvents] = useState<number>(0);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [isClearing, setIsClearing] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    document.title = "Analytics - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !isAdmin) {
      navigate("/dashboard");
      toast.error("Access denied");
    }
  }, [isAdmin, checking, navigate]);

  // Set up realtime subscription
  useEffect(() => {
    if (!user || !isAdmin) return;

    const channel = supabase
      .channel('analytics-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'analytics_events'
        },
        (payload) => {
          console.log('New analytics event:', payload);
          setRealtimeEvents(prev => prev + 1);
          
          // Trigger a refresh of stats
          fetchAnalytics();
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user || !isAdmin) return;

    fetchAnalytics();
  }, [user, isAdmin, realtimeEvents, dateRange]);

  async function fetchAnalytics() {
      try {
        // Build date filter
        let dateFilter = dateRange?.from ? dateRange.from.toISOString() : undefined;
        let dateFilterEnd = dateRange?.to ? dateRange.to.toISOString() : undefined;

        // Total registered users
        const { count: usersCount } = await supabase
          .from("profiles")
          .select("*", { count: "exact", head: true });
        setTotalUsers(usersCount || 0);

        // Active users in selected period (default to last 7 days)
        const defaultStart = dateRange?.from || subDays(new Date(), 7);
        const { data: activeUsersData } = await supabase
          .from("analytics_events")
          .select("user_id")
          .gte("created_at", defaultStart.toISOString())
          .not("user_id", "is", null);
        
        const uniqueActiveUsers = new Set(activeUsersData?.map(e => e.user_id));
        setActiveUsers(uniqueActiveUsers.size);

        // Total unique page views (count distinct session_id + page_path combinations)
        let pageViewsQuery = supabase
          .from("analytics_events")
          .select("session_id, page_path")
          .eq("event_type", "page_view");
        
        if (dateFilter) pageViewsQuery = pageViewsQuery.gte("created_at", dateFilter);
        if (dateFilterEnd) pageViewsQuery = pageViewsQuery.lte("created_at", dateFilterEnd);

        const { data: allPageViews } = await pageViewsQuery;
        
        const uniqueViews = new Set(
          allPageViews?.map(e => `${e.session_id}-${e.page_path}`)
        );
        setTotalPageViews(uniqueViews.size);

        // Average session duration
        let durationQuery = supabase
          .from("analytics_events")
          .select("session_id, duration_ms")
          .eq("event_type", "page_view")
          .not("duration_ms", "is", null);
        
        if (dateFilter) durationQuery = durationQuery.gte("created_at", dateFilter);
        if (dateFilterEnd) durationQuery = durationQuery.lte("created_at", dateFilterEnd);

        const { data: durationData } = await durationQuery;
        
        if (durationData && durationData.length > 0) {
          const sessionDurations = new Map<string, number>();
          durationData.forEach(e => {
            const current = sessionDurations.get(e.session_id) || 0;
            sessionDurations.set(e.session_id, current + (e.duration_ms || 0));
          });
          const totalDuration = Array.from(sessionDurations.values()).reduce((a, b) => a + b, 0);
          setAvgSessionDuration(Math.round(totalDuration / sessionDurations.size / 1000)); // Convert to seconds
        }

        // Top 10 pages by views
        const { data: pagesData } = await supabase.rpc("get_page_stats_top10" as any);
        
        // If RPC doesn't exist, use manual aggregation
        let pageDetailsQuery = supabase
          .from("analytics_events")
          .select("page_path, user_id, duration_ms, session_id")
          .eq("event_type", "page_view");
        
        if (dateFilter) pageDetailsQuery = pageDetailsQuery.gte("created_at", dateFilter);
        if (dateFilterEnd) pageDetailsQuery = pageDetailsQuery.lte("created_at", dateFilterEnd);

        const { data: pageViewsData } = await pageDetailsQuery;

        if (pageViewsData) {
          const pageMap = new Map<string, { 
            sessions: Set<string>; 
            users: Set<string>; 
            durations: number[] 
          }>();
          
          pageViewsData.forEach(e => {
            if (!pageMap.has(e.page_path)) {
              pageMap.set(e.page_path, { 
                sessions: new Set(), 
                users: new Set(), 
                durations: [] 
              });
            }
            const stat = pageMap.get(e.page_path)!;
            stat.sessions.add(e.session_id);
            if (e.user_id) stat.users.add(e.user_id);
            if (e.duration_ms) stat.durations.push(e.duration_ms);
          });

          const topPages = Array.from(pageMap.entries())
            .map(([path, stat]) => ({
              page_path: path,
              views: stat.sessions.size, // Count unique sessions
              unique_users: stat.users.size,
              avg_duration_ms: stat.durations.length > 0 
                ? Math.round(stat.durations.reduce((a, b) => a + b, 0) / stat.durations.length)
                : 0
            }))
            .sort((a, b) => b.views - a.views)
            .slice(0, 10);
          
          setPageStats(topPages);
        }

        // Top clicked elements
        let clicksQuery = supabase
          .from("analytics_events")
          .select("element_id, user_id")
          .eq("event_type", "click")
          .not("element_id", "is", null);
        
        if (dateFilter) clicksQuery = clicksQuery.gte("created_at", dateFilter);
        if (dateFilterEnd) clicksQuery = clicksQuery.lte("created_at", dateFilterEnd);

        const { data: clicksData } = await clicksQuery;

        if (clicksData) {
          const clickMap = new Map<string, { clicks: number; users: Set<string> }>();
          clicksData.forEach(e => {
            if (!e.element_id) return;
            if (!clickMap.has(e.element_id)) {
              clickMap.set(e.element_id, { clicks: 0, users: new Set() });
            }
            const stat = clickMap.get(e.element_id)!;
            stat.clicks++;
            if (e.user_id) stat.users.add(e.user_id);
          });

          const topClicks = Array.from(clickMap.entries())
            .map(([id, stat]) => ({
              element_id: id,
              clicks: stat.clicks,
              unique_users: stat.users.size
            }))
            .sort((a, b) => b.clicks - a.clicks)
            .slice(0, 10);
          
          setClickStats(topClicks);
        }

        // Daily page views for chart (unique sessions per day)
        const chartStart = dateRange?.from || subDays(new Date(), 30);
        let dailyQuery = supabase
          .from("analytics_events")
          .select("created_at, session_id")
          .eq("event_type", "page_view")
          .gte("created_at", chartStart.toISOString());
        
        if (dateFilterEnd) dailyQuery = dailyQuery.lte("created_at", dateFilterEnd);

        const { data: dailyData } = await dailyQuery;

        if (dailyData) {
          const dayMap = new Map<string, Set<string>>();
          dailyData.forEach(e => {
            const day = format(new Date(e.created_at), "yyyy-MM-dd");
            if (!dayMap.has(day)) {
              dayMap.set(day, new Set());
            }
            dayMap.get(day)!.add(e.session_id);
          });

          const daily = Array.from(dayMap.entries())
            .map(([date, sessions]) => ({ date, views: sessions.size }))
            .sort((a, b) => a.date.localeCompare(b.date));
          
          setDailyStats(daily);
        }

        // Fetch all events for journey analysis
        let eventsQuery = supabase
          .from("analytics_events")
          .select("session_id, page_path, created_at, user_id, event_type, element_id, duration_ms")
          .order("created_at", { ascending: true });
        
        if (dateFilter) eventsQuery = eventsQuery.gte("created_at", dateFilter);
        if (dateFilterEnd) eventsQuery = eventsQuery.lte("created_at", dateFilterEnd);

        const { data: allEvents } = await eventsQuery;

        if (allEvents) {
          const analysis = analyzeUserJourneys(allEvents.filter(e => e.event_type === 'page_view'));
          setJourneys(analysis.journeys);
          setTransitions(analysis.transitions);

          // Analyze funnel
          const funnel = analyzeFunnel(allEvents);
          setFunnelData(funnel);

          // Analyze heatmap
          const heatmap = analyzeClickHeatmap(allEvents.filter(e => e.event_type === 'click'));
          const heatmapArray: HeatmapData[] = Array.from(heatmap.entries())
            .map(([elementId, data]) => ({
              elementId,
              count: data.count,
              uniqueUsers: data.uniqueUsers,
              pages: Array.from(data.pages)
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 20);
          setHeatmapData(heatmapArray);

          // Calculate bounce rate and engagement metrics
          const pageViewEvents = allEvents.filter(e => e.event_type === 'page_view');
          const clickEvents = allEvents.filter(e => e.event_type === 'click');
          
          const sessionMap = new Map<string, any[]>();
          pageViewEvents.forEach(e => {
            if (!sessionMap.has(e.session_id)) {
              sessionMap.set(e.session_id, []);
            }
            sessionMap.get(e.session_id)!.push(e);
          });

          const sessions = Array.from(sessionMap.values());
          const totalSessionsCount = sessions.length;
          const singlePageSessions = sessions.filter(s => s.length === 1).length;
          const bounceRateCalc = totalSessionsCount > 0 ? (singlePageSessions / totalSessionsCount) * 100 : 0;

          setBounceRate(bounceRateCalc);
          setTotalSessions(totalSessionsCount);
          setBouncedSessions(singlePageSessions);

          // Engagement metrics
          const avgPages = totalSessionsCount > 0 ? pageViewEvents.length / totalSessionsCount : 0;
          setAvgPagesPerSession(avgPages);

          const avgClicks = totalSessionsCount > 0 ? clickEvents.length / totalSessionsCount : 0;
          setAvgClicksPerSession(avgClicks);

          const totalDuration = pageViewEvents.reduce((sum, e) => sum + (e.duration_ms || 0), 0);
          const avgTime = pageViewEvents.length > 0 ? totalDuration / pageViewEvents.length / 1000 : 0;
          setAvgTimeOnPage(avgTime);

          // Returning visitors
          const userSessions = new Map<string, number>();
          pageViewEvents.forEach(e => {
            if (e.user_id) {
              userSessions.set(e.user_id, (userSessions.get(e.user_id) || 0) + 1);
            }
          });
          const returningUsers = Array.from(userSessions.values()).filter(count => count > 1).length;
          const returningRate = userSessions.size > 0 ? (returningUsers / userSessions.size) * 100 : 0;
          setReturningVisitorRate(returningRate);

          // Interaction rate (sessions with clicks / total sessions)
          const sessionsWithClicks = new Set(clickEvents.map(e => e.session_id)).size;
          const interactionRateCalc = totalSessionsCount > 0 ? (sessionsWithClicks / totalSessionsCount) * 100 : 0;
          setInteractionRate(interactionRateCalc);
        }

        // User segmentation analysis
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, is_premium");

        const premiumUserIds = new Set(
          profiles?.filter(p => p.is_premium).map(p => p.id) || []
        );

        if (allEvents && profiles) {
          const freeEvents = allEvents.filter(e => e.user_id && !premiumUserIds.has(e.user_id));
          const premiumEvents = allEvents.filter(e => e.user_id && premiumUserIds.has(e.user_id));

          const calculateSegmentMetrics = (events: typeof allEvents) => {
            const pageViews = events.filter(e => e.event_type === 'page_view');
            const clicks = events.filter(e => e.event_type === 'click');
            const uniqueUsers = new Set(events.map(e => e.user_id).filter(Boolean));
            
            const sessionMap = new Map<string, any[]>();
            pageViews.forEach(e => {
              if (!sessionMap.has(e.session_id)) {
                sessionMap.set(e.session_id, []);
              }
              sessionMap.get(e.session_id)!.push(e);
            });

            const sessions = sessionMap.size;
            const totalDuration = pageViews.reduce((sum, e) => sum + (e.duration_ms || 0), 0);
            const avgDuration = pageViews.length > 0 ? totalDuration / pageViews.length / 1000 : 0;
            const pagesPerSession = sessions > 0 ? pageViews.length / sessions : 0;

            return {
              users: uniqueUsers.size,
              sessions,
              pageViews: pageViews.length,
              avgSessionDuration: avgDuration,
              avgPagesPerSession: pagesPerSession,
              clicks: clicks.length,
            };
          };

          setFreeUserMetrics(calculateSegmentMetrics(freeEvents));
          setPremiumUserMetrics(calculateSegmentMetrics(premiumEvents));
        }

      } catch (error) {
        console.error("Failed to fetch analytics:", error);
        toast.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
  }

  async function handleClearData() {
    setIsClearing(true);
    try {
      const { error } = await supabase
        .from("analytics_events")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all records

      if (error) throw error;

      toast.success("Analytics data cleared successfully");
      fetchAnalytics();
    } catch (error) {
      console.error("Failed to clear analytics data:", error);
      toast.error("Failed to clear analytics data");
    } finally {
      setIsClearing(false);
    }
  }

  const exportCSV = async (type: "all" | "page_views" | "clicks") => {
    try {
      let query = supabase.from("analytics_events").select("*");
      
      if (type === "page_views") {
        query = query.eq("event_type", "page_view");
      } else if (type === "clicks") {
        query = query.eq("event_type", "click");
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;

      const headers = [
        "id",
        "created_at",
        "user_id",
        "session_id",
        "event_type",
        "page_path",
        "element_id",
        "referrer",
        "duration_ms"
      ];

      const rows = data?.map(row => [
        row.id,
        row.created_at,
        row.user_id || "",
        row.session_id,
        row.event_type,
        row.page_path,
        row.element_id || "",
        row.referrer || "",
        row.duration_ms || ""
      ]) || [];

      const csvContent = [
        headers.join(","),
        ...rows.map(row => row.join(","))
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ignitia-analytics-${type}-${format(new Date(), "yyyy-MM-dd")}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast.success("Analytics exported successfully");
    } catch (error) {
      console.error("Failed to export analytics:", error);
      toast.error("Failed to export analytics");
    }
  };

  if (checking || loading) {
    return (
      <AdminGuard>
        <div className="min-h-screen flex flex-col bg-background">
          <Navigation />
        <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
            <Skeleton className="h-12 w-64 mb-8" />
            <Skeleton className="h-96 w-full" />
          </main>
          <Footer />
        </div>
      </AdminGuard>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(5rem + 3rem)' }}>
          {/* Header */}
          <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/dashboard")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Admin
                </Button>
                <Badge variant="outline" className="flex items-center gap-2">
                  <Activity className="h-3 w-3 text-green-500 animate-pulse" />
                  Live Updates
                </Badge>
              </div>
              <h1 className="text-3xl font-bold">Analytics</h1>
              <p className="text-muted-foreground">
                Track user activity and engagement in real-time
              </p>
            </div>
            <div className="flex items-center gap-2">
              <DateRangePicker
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button>
                    <Download className="h-4 w-4 mr-2" />
                    Download CSV
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => exportCSV("all")}>
                    All Events
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportCSV("page_views")}>
                    Page Views Only
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportCSV("clicks")}>
                    Clicks Only
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear Analytics Data</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all analytics data. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleClearData}
                      disabled={isClearing}
                    >
                      {isClearing ? "Clearing..." : "Clear All Data"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalUsers}</div>
                <p className="text-xs text-muted-foreground">Registered accounts</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Active Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeUsers}</div>
                <p className="text-xs text-muted-foreground">
                  {dateRange?.from ? "In selected period" : "Last 7 days"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Total Page Views
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalPageViews.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">
                  {dateRange?.from ? "In selected period" : "All time"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Avg Session Duration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatDuration(avgSessionDuration)}</div>
                <p className="text-xs text-muted-foreground">Per session</p>
              </CardContent>
            </Card>

            <ActiveUsersWidget />

            <BounceRateWidget
              bounceRate={bounceRate}
              totalSessions={totalSessions}
              bouncedSessions={bouncedSessions}
            />
          </div>

          {/* Engagement Metrics */}
          <EngagementMetrics
            avgPagesPerSession={avgPagesPerSession}
            avgClicksPerSession={avgClicksPerSession}
            avgTimeOnPage={avgTimeOnPage}
            returningVisitorRate={returningVisitorRate}
            interactionRate={interactionRate}
          />

          {/* User Segmentation */}
          <UserSegmentComparison
            freeUsers={freeUserMetrics}
            premiumUsers={premiumUserMetrics}
          />

          {/* Page Views Table */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Top Pages by Views</CardTitle>
              <CardDescription>Most visited pages in your application</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Page</th>
                      <th className="text-right py-3 px-4">Views</th>
                      <th className="text-right py-3 px-4">Unique Users</th>
                      <th className="text-right py-3 px-4">Avg Time on Page</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageStats.map((stat, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-3 px-4 font-mono text-sm">{stat.page_path}</td>
                        <td className="text-right py-3 px-4">{stat.views}</td>
                        <td className="text-right py-3 px-4">{stat.unique_users}</td>
                        <td className="text-right py-3 px-4">
                          {stat.avg_duration_ms > 0 ? formatDuration(Math.round(stat.avg_duration_ms / 1000)) : "-"}
                        </td>
                      </tr>
                    ))}
                    {pageStats.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-muted-foreground">
                          No page view data yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Top Clicked Elements */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Top Clicked Elements</CardTitle>
              <CardDescription>Most interacted buttons and links</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Element</th>
                      <th className="text-right py-3 px-4">Clicks</th>
                      <th className="text-right py-3 px-4">Unique Users</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clickStats.map((stat, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-3 px-4 font-mono text-sm">{stat.element_id}</td>
                        <td className="text-right py-3 px-4">{stat.clicks}</td>
                        <td className="text-right py-3 px-4">{stat.unique_users}</td>
                      </tr>
                    ))}
                    {clickStats.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-muted-foreground">
                          No click data yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Conversion Funnel */}
          <div className="mb-6">
            <ConversionFunnel data={funnelData} />
          </div>

          {/* Click Heatmap */}
          <div className="mb-6">
            <ClickHeatmap data={heatmapData} />
          </div>

          {/* User Journey Visualization */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>User Journey Paths</CardTitle>
              <CardDescription>Most common sequences of pages users visit</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {journeys.map((journey, idx) => (
                  <div key={idx} className="p-4 border rounded-lg bg-card">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{journey.count} sessions</Badge>
                        <Badge variant="outline">{journey.users.size} users</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {journey.path.map((page, pageIdx) => (
                        <div key={pageIdx} className="flex items-center gap-2">
                          <div className="px-3 py-1 bg-accent rounded-md text-sm font-mono">
                            {page}
                          </div>
                          {pageIdx < journey.path.length - 1 && (
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {journeys.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No journey data yet. Data will appear as users navigate through your app.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Page Transitions */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Page Transitions</CardTitle>
              <CardDescription>Most common navigation flows between pages</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">From Page</th>
                      <th className="text-center py-3 px-4"></th>
                      <th className="text-left py-3 px-4">To Page</th>
                      <th className="text-right py-3 px-4">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transitions.map((transition, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-3 px-4 font-mono text-sm">{transition.from}</td>
                        <td className="text-center py-3 px-4">
                          <ArrowRight className="h-4 w-4 text-muted-foreground mx-auto" />
                        </td>
                        <td className="py-3 px-4 font-mono text-sm">{transition.to}</td>
                        <td className="text-right py-3 px-4">
                          <Badge variant="secondary">{transition.count}</Badge>
                        </td>
                      </tr>
                    ))}
                    {transitions.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-8 text-muted-foreground">
                          No transition data yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Daily Views Chart */}
          {dailyStats.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Page Views Trend</CardTitle>
                <CardDescription>Daily page views for the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {dailyStats.map((stat) => (
                    <div key={stat.date} className="flex items-center gap-4">
                      <div className="w-24 text-sm text-muted-foreground">
                        {format(new Date(stat.date), "MMM dd")}
                      </div>
                      <div className="flex-1">
                        <div
                          className="bg-primary h-6 rounded"
                          style={{
                            width: `${(stat.views / Math.max(...dailyStats.map(s => s.views))) * 100}%`,
                            minWidth: "2px"
                          }}
                        />
                      </div>
                      <div className="w-16 text-right text-sm font-medium">
                        {stat.views}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
};

export default AdminAnalytics;
