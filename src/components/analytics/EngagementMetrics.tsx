import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, MousePointer, FileText, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface EngagementMetricsProps {
  avgPagesPerSession: number;
  avgClicksPerSession: number;
  avgTimeOnPage: number;
  returningVisitorRate: number;
  interactionRate: number;
}

export const EngagementMetrics = ({
  avgPagesPerSession,
  avgClicksPerSession,
  avgTimeOnPage,
  returningVisitorRate,
  interactionRate
}: EngagementMetricsProps) => {
  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return "0s";
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}min`;
    return `${Math.round(seconds / 3600)}h`;
  };
  const getEngagementLevel = (rate: number) => {
    if (rate >= 70) return { label: "Excellent", variant: "default" as const, color: "text-green-500" };
    if (rate >= 50) return { label: "Good", variant: "secondary" as const, color: "text-blue-500" };
    if (rate >= 30) return { label: "Fair", variant: "outline" as const, color: "text-yellow-500" };
    return { label: "Low", variant: "destructive" as const, color: "text-red-500" };
  };

  const engagement = getEngagementLevel(interactionRate);

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              User Engagement Metrics
            </CardTitle>
            <CardDescription>
              Measure how users interact with your application
            </CardDescription>
          </div>
          <Badge variant={engagement.variant}>
            {engagement.label} Engagement
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span className="text-sm">Pages/Session</span>
            </div>
            <div className="text-2xl font-bold">{avgPagesPerSession.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Average pages viewed</p>
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MousePointer className="h-4 w-4" />
              <span className="text-sm">Clicks/Session</span>
            </div>
            <div className="text-2xl font-bold">{avgClicksPerSession.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Average interactions</p>
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">Time on Page</span>
            </div>
            <div className="text-2xl font-bold">{formatDuration(avgTimeOnPage)}</div>
            <p className="text-xs text-muted-foreground">Average duration</p>
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span className="text-sm">Returning Visitors</span>
            </div>
            <div className="text-2xl font-bold">{returningVisitorRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Multiple visits</p>
          </div>

          <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span className="text-sm">Interaction Rate</span>
            </div>
            <div className={`text-2xl font-bold ${engagement.color}`}>
              {interactionRate.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">User engagement</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
