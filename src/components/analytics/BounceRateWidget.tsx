import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown } from "lucide-react";

interface BounceRateWidgetProps {
  bounceRate: number;
  totalSessions: number;
  bouncedSessions: number;
}

export const BounceRateWidget = ({ bounceRate, totalSessions, bouncedSessions }: BounceRateWidgetProps) => {
  const getBounceRateColor = (rate: number) => {
    if (rate < 40) return "text-green-500";
    if (rate < 60) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <TrendingDown className="h-4 w-4" />
          Bounce Rate
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${getBounceRateColor(bounceRate)}`}>
          {bounceRate.toFixed(1)}%
        </div>
        <p className="text-xs text-muted-foreground">
          {bouncedSessions} of {totalSessions} sessions
        </p>
        <CardDescription className="mt-2 text-xs">
          Single-page sessions without interaction
        </CardDescription>
      </CardContent>
    </Card>
  );
};
