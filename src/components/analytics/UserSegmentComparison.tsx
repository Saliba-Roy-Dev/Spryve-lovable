import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Crown, Activity, Eye, Clock, MousePointer } from "lucide-react";

interface SegmentMetrics {
  users: number;
  sessions: number;
  pageViews: number;
  avgSessionDuration: number;
  avgPagesPerSession: number;
  clicks: number;
}

interface UserSegmentComparisonProps {
  freeUsers: SegmentMetrics;
  premiumUsers: SegmentMetrics;
}

export const UserSegmentComparison = ({ freeUsers, premiumUsers }: UserSegmentComparisonProps) => {
  const formatDuration = (seconds: number): string => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}min`;
    return `${Math.round(seconds / 3600)}h`;
  };

  const MetricRow = ({ 
    icon: Icon, 
    label, 
    freeValue, 
    premiumValue, 
    format = (v: any) => v.toLocaleString() 
  }: { 
    icon: any; 
    label: string; 
    freeValue: any; 
    premiumValue: any; 
    format?: (v: any) => string;
  }) => (
    <div className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm">{label}</span>
      </div>
      <div className="flex gap-6">
        <div className="text-right">
          <div className="text-sm font-medium">{format(freeValue)}</div>
          <div className="text-xs text-muted-foreground">Free</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-primary">{format(premiumValue)}</div>
          <div className="text-xs text-muted-foreground">Premium</div>
        </div>
      </div>
    </div>
  );

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          User Segment Comparison
        </CardTitle>
        <CardDescription>
          Compare behavior between free and premium users
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <MetricRow
            icon={Users}
            label="Total Users"
            freeValue={freeUsers.users}
            premiumValue={premiumUsers.users}
          />
          <MetricRow
            icon={Activity}
            label="Sessions"
            freeValue={freeUsers.sessions}
            premiumValue={premiumUsers.sessions}
          />
          <MetricRow
            icon={Eye}
            label="Page Views"
            freeValue={freeUsers.pageViews}
            premiumValue={premiumUsers.pageViews}
          />
          <MetricRow
            icon={Clock}
            label="Avg Session Duration"
            freeValue={freeUsers.avgSessionDuration}
            premiumValue={premiumUsers.avgSessionDuration}
            format={formatDuration}
          />
          <MetricRow
            icon={Eye}
            label="Avg Pages/Session"
            freeValue={freeUsers.avgPagesPerSession}
            premiumValue={premiumUsers.avgPagesPerSession}
            format={(v) => v.toFixed(1)}
          />
          <MetricRow
            icon={MousePointer}
            label="Total Clicks"
            freeValue={freeUsers.clicks}
            premiumValue={premiumUsers.clicks}
          />
        </div>
        <div className="mt-4 flex gap-4 justify-center">
          <Badge variant="outline">
            <Users className="h-3 w-3 mr-1" />
            Free Users
          </Badge>
          <Badge variant="default">
            <Crown className="h-3 w-3 mr-1" />
            Premium Users
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
