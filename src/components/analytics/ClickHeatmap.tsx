import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MousePointer2, Users } from "lucide-react";

interface HeatmapData {
  elementId: string;
  count: number;
  uniqueUsers: number;
  pages: string[];
}

interface ClickHeatmapProps {
  data: HeatmapData[];
}

export function ClickHeatmap({ data }: ClickHeatmapProps) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Click Heatmap</CardTitle>
          <CardDescription>Most clicked elements across your app</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No click data yet. Data will appear as users interact with elements.
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxClicks = Math.max(...data.map(d => d.count));

  // Define heat colors based on intensity
  const getHeatColor = (count: number) => {
    const intensity = (count / maxClicks) * 100;
    if (intensity >= 75) return "bg-red-500/20 border-red-500 text-red-700 dark:text-red-400";
    if (intensity >= 50) return "bg-orange-500/20 border-orange-500 text-orange-700 dark:text-orange-400";
    if (intensity >= 25) return "bg-yellow-500/20 border-yellow-500 text-yellow-700 dark:text-yellow-400";
    return "bg-blue-500/20 border-blue-500 text-blue-700 dark:text-blue-400";
  };

  const getHeatLabel = (count: number) => {
    const intensity = (count / maxClicks) * 100;
    if (intensity >= 75) return "Very High";
    if (intensity >= 50) return "High";
    if (intensity >= 25) return "Medium";
    return "Low";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MousePointer2 className="h-5 w-5" />
          Click Heatmap
        </CardTitle>
        <CardDescription>
          Visual representation of user interaction hotspots
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((item, index) => {
            const intensity = (item.count / maxClicks) * 100;
            
            return (
              <div 
                key={index}
                className={`p-4 border-2 rounded-lg transition-all duration-200 hover:shadow-md ${getHeatColor(item.count)}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-sm font-mono font-semibold break-all">
                        {item.elementId}
                      </code>
                      <Badge variant="secondary" className="text-xs">
                        {getHeatLabel(item.count)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <MousePointer2 className="h-3 w-3" />
                        <span className="font-semibold">{item.count}</span>
                        <span className="text-muted-foreground">clicks</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <span className="font-semibold">{item.uniqueUsers}</span>
                        <span className="text-muted-foreground">users</span>
                      </div>
                    </div>

                    {item.pages.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground">Pages:</span>
                        {item.pages.slice(0, 3).map((page, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs font-mono">
                            {page}
                          </Badge>
                        ))}
                        {item.pages.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{item.pages.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Visual intensity bar */}
                  <div className="flex flex-col items-end gap-1">
                    <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-current transition-all duration-300"
                        style={{ width: `${intensity}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold">
                      {intensity.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 pt-6 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground font-semibold">Heat Intensity</span>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-blue-500/50"></div>
                <span className="text-xs">Low</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-yellow-500/50"></div>
                <span className="text-xs">Medium</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-orange-500/50"></div>
                <span className="text-xs">High</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded bg-red-500/50"></div>
                <span className="text-xs">Very High</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
