import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

interface ActivityLogEntry {
  id: string;
  actor: string;
  action: string;
  subject_type: string;
  subject_id: string;
  created_at: string;
  profiles?: {
    full_name?: string;
    email?: string;
  };
}

interface ActivityListProps {
  orgId: string;
  limit?: number;
}

export default function ActivityList({ orgId, limit = 50 }: ActivityListProps) {
  const [activities, setActivities] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadActivity = async () => {
      try {
        const { data, error } = await supabase
          .from('activity_log')
          .select(`
            id,
            actor,
            action,
            subject_type,
            subject_id,
            created_at,
            profiles(full_name, email)
          `)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (error) {
          console.error('Error loading activity:', error);
        } else {
          setActivities(data || []);
        }
      } catch (error) {
        console.error('Error loading activity:', error);
      } finally {
        setLoading(false);
      }
    };

    loadActivity();
  }, [orgId, limit]);

  if (loading) {
    return (
      <div className="border rounded-2xl p-4">
        <h3 className="font-medium mb-2">Recent Activity</h3>
        <div className="text-sm">Loading activity...</div>
      </div>
    );
  }

  return (
    <div className="border rounded-2xl p-4">
      <h3 className="font-medium mb-2">Recent Activity</h3>
      <div className="space-y-2 text-xs max-h-96 overflow-y-auto">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex flex-col space-y-1 pb-2 border-b border-border/50 last:border-0"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {activity.profiles?.full_name || 'Unknown User'}
              </span>
              <span className="text-muted-foreground">
                {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
              </span>
            </div>
            <div className="text-muted-foreground">
              {activity.action} • {activity.subject_type} • 
              <span className="font-mono text-xs">
                {activity.subject_id.slice(0, 8)}...
              </span>
            </div>
          </div>
        ))}
        {activities.length === 0 && (
          <div className="text-sm text-muted-foreground">No recent activity</div>
        )}
      </div>
    </div>
  );
}