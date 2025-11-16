import { useEffect, useState } from 'react';
import { Home, Undo2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AdminGuard from '@/routes/AdminGuard';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface ActivityLog {
  id: string;
  action: string;
  subject_type: string;
  subject_id: string;
  actor: string;
  created_at: string;
  metadata: any;
}

export default function AdminActivityDashboard() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .in('subject_type', ['resource', 'program'])
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setActivities(data || []);
    } catch (error) {
      console.error('Error loading activities:', error);
      toast({
        title: "Error",
        description: "Failed to load activity log",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUndo = async (activity: ActivityLog) => {
    try {
      const metadata = activity.metadata;
      const tableName = activity.subject_type === 'resource' ? 'resources' : 'programs';

      // Restore previous values if they exist
      if (metadata?.previous_values) {
        const { error } = await supabase
          .from(tableName)
          .update(metadata.previous_values)
          .eq('id', activity.subject_id);

        if (error) throw error;

        // If it was a tier change, also update visibility table
        if (metadata.previous_values.tier) {
          if (activity.subject_type === 'resource') {
            await supabase.rpc('set_resource_tier', {
              p_resource_id: activity.subject_id,
              p_tier: metadata.previous_values.tier
            });
          } else if (activity.subject_type === 'program') {
            await supabase.rpc('set_program_tier', {
              p_program_id: activity.subject_id,
              p_tier: metadata.previous_values.tier
            });
          }
        }

        toast({
          title: "Success",
          description: "Change has been undone",
        });

        loadActivities();
      } else {
        toast({
          title: "Cannot Undo",
          description: "No previous values stored for this action",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error undoing action:', error);
      toast({
        title: "Error",
        description: "Failed to undo action",
        variant: "destructive",
      });
    }
  };

  const getActionDescription = (activity: ActivityLog) => {
    const action = activity.action.toLowerCase();
    const type = activity.subject_type;
    
    if (action.includes('update')) {
      const changed = Object.keys(activity.metadata?.changed_fields || {});
      return `Updated ${type} ${changed.length > 0 ? `(${changed.join(', ')})` : ''}`;
    }
    if (action.includes('create')) return `Created new ${type}`;
    if (action.includes('delete')) return `Deleted ${type}`;
    return activity.action;
  };

  const canUndo = (activity: ActivityLog) => {
    return activity.metadata?.previous_values !== undefined;
  };

  if (loading) {
    return (
      <AdminGuard>
        <div className="p-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </AdminGuard>
    );
  }

  return (
    <AdminGuard>
      <div className="p-6 space-y-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Activity Dashboard</h1>
            <p className="text-muted-foreground">
              Recent changes to resources and programs with undo capabilities
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Admin Home
            </Link>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Showing last 100 changes to resources and programs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No activity recorded yet
                </div>
              ) : (
                activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={activity.subject_type === 'resource' ? 'default' : 'secondary'}>
                          {activity.subject_type}
                        </Badge>
                        <span className="font-medium">
                          {getActionDescription(activity)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(activity.created_at), 'PPpp')}
                      </div>

                      {activity.metadata?.changed_fields && (
                        <div className="text-sm">
                          <p className="text-muted-foreground mb-1">Changes:</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {Object.entries(activity.metadata.changed_fields).map(([key, value]) => (
                              <div key={key} className="flex gap-2">
                                <span className="font-medium">{key}:</span>
                                <span className="text-muted-foreground">
                                  {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {canUndo(activity) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUndo(activity)}
                        className="flex items-center gap-2"
                      >
                        <Undo2 className="h-4 w-4" />
                        Undo
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminGuard>
  );
}
