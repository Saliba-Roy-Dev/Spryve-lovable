import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { CheckCircle2, XCircle, AlertTriangle, RefreshCw, Loader2, Database } from 'lucide-react';
import { toast } from 'sonner';

interface HealthCheckResult {
  table: string;
  status: 'connected' | 'empty' | 'error';
  message: string;
  count?: number;
}

export function AdminHealthCheck() {
  const [results, setResults] = useState<HealthCheckResult[]>([]);
  const [loading, setLoading] = useState(true);

  const tablesToCheck = [
    { name: 'programs', label: 'Programs' },
    { name: 'resources', label: 'Resources' },
    { name: 'newsletter_subscribers', label: 'Newsletter Subscribers' },
    { name: 'payment_events', label: 'Payment Events' },
    { name: 'payments', label: 'Payments' },
    { name: 'subscriptions', label: 'Subscriptions' },
    { name: 'banners', label: 'Banners' },
    { name: 'activity_log', label: 'Activity Log' },
  ];

  const runHealthCheck = async () => {
    setLoading(true);
    const checkResults: HealthCheckResult[] = [];

    for (const table of tablesToCheck) {
      try {
        const { count, error } = await supabase
          .from(table.name as any)
          .select('*', { count: 'exact', head: true });

        if (error) {
          // Check if it's an RLS error
          if (error.code === '42501' || error.message?.includes('permission')) {
            checkResults.push({
              table: table.label,
              status: 'error',
              message: 'RLS permission denied',
            });
          } else {
            checkResults.push({
              table: table.label,
              status: 'error',
              message: error.message || 'Unknown error',
            });
          }
        } else {
          checkResults.push({
            table: table.label,
            status: count && count > 0 ? 'connected' : 'empty',
            message: count && count > 0 ? `${count} records` : 'No data yet',
            count: count || 0,
          });
        }
      } catch (err: any) {
        checkResults.push({
          table: table.label,
          status: 'error',
          message: err.message || 'Failed to connect',
        });
      }
    }

    setResults(checkResults);
    setLoading(false);
  };

  useEffect(() => {
    runHealthCheck();
  }, []);

  const getStatusIcon = (status: HealthCheckResult['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'empty':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusBadge = (status: HealthCheckResult['status']) => {
    switch (status) {
      case 'connected':
        return <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">Connected</Badge>;
      case 'empty':
        return <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Empty</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
    }
  };

  const connectedCount = results.filter(r => r.status === 'connected').length;
  const emptyCount = results.filter(r => r.status === 'empty').length;
  const errorCount = results.filter(r => r.status === 'error').length;

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Admin Health Check</CardTitle>
              <CardDescription className="text-xs">Database connectivity status</CardDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={runHealthCheck}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span>{connectedCount} connected</span>
              </div>
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
                <span>{emptyCount} empty</span>
              </div>
              {errorCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <XCircle className="h-4 w-4 text-destructive" />
                  <span>{errorCount} errors</span>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="divide-y divide-border rounded-lg border">
              {results.map((result) => (
                <div
                  key={result.table}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <div className="flex items-center gap-2">
                    {getStatusIcon(result.status)}
                    <span className="font-medium">{result.table}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      {result.message}
                    </span>
                    {getStatusBadge(result.status)}
                  </div>
                </div>
              ))}
            </div>

            {errorCount > 0 && (
              <p className="text-xs text-muted-foreground">
                Some tables have errors. Check RLS policies and admin permissions.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
