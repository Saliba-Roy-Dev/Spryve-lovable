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
    if (seconds < 60) return `${Math.round(seconds)}s`;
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
    <div className="grid grid-cols-[1fr,auto,auto] gap-4 items-center py-3 border-b border-border/50 last:border-0">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-right min-w-[80px]">
        <div className="text-sm font-medium">{format(freeValue)}</div>
        <div className="text-xs text-muted-foreground">Free</div>
      </div>
      <div className="text-right min-w-[80px]">
        <div className="text-sm font-medium text-primary">{format(premiumValue)}</div>
        <div className="text-xs text-muted-foreground">Premium</div>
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
        <div className="mt-6 pt-4 border-t flex gap-4 justify-center">
          <Badge variant="outline" className="gap-1">
            <Users className="h-3 w-3" />
            Free Users
          </Badge>
          <Badge variant="default" className="gap-1">
            <Crown className="h-3 w-3" />
            Premium Users
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};

