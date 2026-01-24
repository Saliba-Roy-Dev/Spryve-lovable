import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Presence Tracker Component
 * Tracks user presence with deferred initialization for performance
 */
export function PresenceTracker() {
  const { user } = useAuth();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!user) return;

    // Defer presence tracking until after initial render
    const initPresence = () => {
      const channel = supabase.channel("active-users-presence");
      channelRef.current = channel;

      channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
          });
        }
      });

      // Update presence every 30 seconds
      intervalRef.current = setInterval(() => {
        channel.track({
          user_id: user.id,
          online_at: new Date().toISOString(),
        });
      }, 30000);
    };

    // Use requestIdleCallback for non-blocking initialization
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(() => initPresence(), { timeout: 3000 });
      return () => {
        cancelIdleCallback(id);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        if (channelRef.current) {
          channelRef.current.unsubscribe();
        }
      };
    } else {
      // Fallback for Safari
      const timer = setTimeout(initPresence, 1000);
      return () => {
        clearTimeout(timer);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        if (channelRef.current) {
          channelRef.current.unsubscribe();
        }
      };
    }
  }, [user]);

  return null;
}