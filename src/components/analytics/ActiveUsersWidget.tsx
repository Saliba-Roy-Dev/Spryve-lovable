import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ActiveUsersWidget() {
  const [activeUsers, setActiveUsers] = useState(0);

  useEffect(() => {
    const channel = supabase.channel("active-users-presence");

    channel
      .on("presence", { event: "sync" }, () => {
        const presenceState = channel.presenceState();
        const count = Object.keys(presenceState).length;
        setActiveUsers(count);
      })
      .on("presence", { event: "join" }, () => {
        const presenceState = channel.presenceState();
        const count = Object.keys(presenceState).length;
        setActiveUsers(count);
      })
      .on("presence", { event: "leave" }, () => {
        const presenceState = channel.presenceState();
        const count = Object.keys(presenceState).length;
        setActiveUsers(count);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          // Track this user's presence
          await channel.track({
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, []);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Active Now
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-2xl font-bold">{activeUsers}</div>
          <Badge variant="secondary" className="animate-pulse">
            <span className="h-2 w-2 rounded-full bg-green-500 mr-1" />
            Live
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">Users online right now</p>
      </CardContent>
    </Card>
  );
}
