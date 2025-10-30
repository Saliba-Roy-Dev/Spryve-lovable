import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface PaymentStats {
  pending: number;
  verified: number;
  rejected: number;
  duplicates: number;
}

export default function PaymentStatsCards() {
  const [stats, setStats] = useState<PaymentStats>({
    pending: 0,
    verified: 0,
    rejected: 0,
    duplicates: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data, error } = await supabase
          .from('payment_events')
          .select('status, evidence_url');

        if (error) throw error;

        // Calculate stats
        const pending = data?.filter(e => e.status === 'pending_review').length || 0;
        const verified = data?.filter(e => e.status === 'verified').length || 0;
        const rejected = data?.filter(e => e.status === 'rejected').length || 0;

        // Check for duplicates
        const urlMap = new Map<string, number>();
        data?.forEach(e => {
          if (e.evidence_url) {
            urlMap.set(e.evidence_url, (urlMap.get(e.evidence_url) || 0) + 1);
          }
        });
        const duplicates = Array.from(urlMap.values()).filter(count => count > 1).length;

        setStats({ pending, verified, rejected, duplicates });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('stats_updates')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'payment_events' },
        () => loadStats()
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const statCards = [
    {
      title: 'Pending Review',
      value: stats.pending,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'Verified',
      value: stats.verified,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Rejected',
      value: stats.rejected,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-500/10',
    },
    {
      title: 'Duplicate Alerts',
      value: stats.duplicates,
      icon: AlertTriangle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-500/10',
    },
  ];

  if (loading) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card) => (
        <Card key={card.title} className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div className="text-3xl font-bold">{card.value}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
