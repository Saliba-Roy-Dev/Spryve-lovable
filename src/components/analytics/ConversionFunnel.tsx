import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, Users } from "lucide-react";

interface FunnelStage {
  stage: string;
  users: number;
  dropoffCount: number;
  dropoffRate: number;
  conversionRate: number;
}

interface ConversionFunnelProps {
  data: FunnelStage[];
}

export function ConversionFunnel({ data }: ConversionFunnelProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>Track user flow through key stages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No funnel data yet. Data will appear as users progress through stages.
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxUsers = Math.max(...data.map(s => s.users));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conversion Funnel</CardTitle>
        <CardDescription>
          Track user progression and identify drop-off points
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {data.map((stage, index) => {
            const widthPercent = maxUsers > 0 ? (stage.users / maxUsers) * 100 : 0;
            const isLastStage = index === data.length - 1;
            
            return (
              <div key={index} className="space-y-2">
                {/* Stage Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono">
                      Stage {index + 1}
                    </Badge>
                    <h4 className="font-semibold">{stage.stage}</h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold">{stage.users}</span>
                      <span className="text-sm text-muted-foreground">users</span>
                    </div>
                    <Badge variant="secondary">
                      {stage.conversionRate.toFixed(1)}% conversion
                    </Badge>
                  </div>
                </div>

                {/* Funnel Bar */}
                <div className="relative">
                  <div 
                    className="h-16 bg-primary rounded-lg flex items-center justify-between px-4 transition-all duration-300"
                    style={{ width: `${widthPercent}%`, minWidth: "20%" }}
                  >
                    <div className="text-primary-foreground font-semibold">
                      {stage.users} users
                    </div>
                  </div>
                </div>

                {/* Drop-off indicator */}
                {!isLastStage && stage.dropoffCount > 0 && (
                  <div className="flex items-center gap-2 ml-4 text-sm">
                    <TrendingDown className="h-4 w-4 text-destructive" />
                    <span className="text-muted-foreground">
                      <span className="font-semibold text-destructive">
                        {stage.dropoffCount} users ({stage.dropoffRate.toFixed(1)}%)
                      </span>
                      {" "}dropped off before next stage
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Summary */}
          <div className="pt-4 border-t">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-accent rounded-lg">
                <div className="text-2xl font-bold">{data[0]?.users || 0}</div>
                <div className="text-sm text-muted-foreground">Started</div>
              </div>
              <div className="text-center p-3 bg-accent rounded-lg">
                <div className="text-2xl font-bold">
                  {data[data.length - 1]?.users || 0}
                </div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div className="text-center p-3 bg-accent rounded-lg">
                <div className="text-2xl font-bold">
                  {data[0]?.users > 0 
                    ? ((data[data.length - 1]?.users / data[0]?.users) * 100).toFixed(1)
                    : 0}%
                </div>
                <div className="text-sm text-muted-foreground">Overall Conversion</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
