import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, Eye, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface PaymentEvent {
  id: string;
  subscription_id: string;
  user_id: string;
  created_at: string;
  reviewed_by?: string;
  reviewed_at?: string;
  verified_at?: string;
  method: string;
  status: string;
  evidence_url?: string;
  payer_name?: string;
  notes?: string;
  is_duplicate?: boolean;
}

interface SubscriptionInfo {
  id: string;
  plan_name: string;
  amount: number;
  billing_full_name?: string;
  billing_email?: string;
}

export default function PaymentEventsTable() {
  const [events, setEvents] = useState<PaymentEvent[]>([]);
  const [subscriptions, setSubscriptions] = useState<Map<string, SubscriptionInfo>>(new Map());
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<PaymentEvent | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const loadPaymentEvents = async () => {
    setLoading(true);
    try {
      // Fetch payment events
      const { data: eventsData, error: eventsError } = await supabase
        .from('payment_events')
        .select('*')
        .order('created_at', { ascending: false });

      if (eventsError) throw eventsError;

      // Check for duplicate receipts
      const eventsWithDuplicates = await checkDuplicates(eventsData || []);
      setEvents(eventsWithDuplicates);

      // Fetch subscription details
      const subIds = [...new Set(eventsData?.map(e => e.subscription_id) || [])];
      const { data: subsData, error: subsError } = await supabase
        .from('subscriptions')
        .select('id, plan_name, amount, billing_full_name, billing_email')
        .in('id', subIds);

      if (!subsError && subsData) {
        const subsMap = new Map(subsData.map(s => [s.id, s]));
        setSubscriptions(subsMap);
      }
    } catch (error) {
      console.error('Error loading payment events:', error);
      toast({
        title: 'Error loading payment events',
        description: 'Please try refreshing the page',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const checkDuplicates = async (events: PaymentEvent[]): Promise<PaymentEvent[]> => {
    // Group by evidence URL to find duplicates
    const urlMap = new Map<string, number>();
    events.forEach(e => {
      if (e.evidence_url) {
        urlMap.set(e.evidence_url, (urlMap.get(e.evidence_url) || 0) + 1);
      }
    });

    return events.map(e => ({
      ...e,
      is_duplicate: e.evidence_url ? (urlMap.get(e.evidence_url) || 0) > 1 : false
    }));
  };

  useEffect(() => {
    loadPaymentEvents();

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('payment_events_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'payment_events' },
        () => {
          loadPaymentEvents();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleReview = async (eventId: string, newStatus: 'verified' | 'rejected') => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const updateData: any = {
        status: newStatus,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        notes: reviewNotes || undefined,
      };

      if (newStatus === 'verified') {
        updateData.verified_at = new Date().toISOString();

        // Update subscription status to active
        const event = events.find(e => e.id === eventId);
        if (event) {
          await supabase
            .from('subscriptions')
            .update({ status: 'active' })
            .eq('id', event.subscription_id);
        }
      }

      const { error } = await supabase
        .from('payment_events')
        .update(updateData)
        .eq('id', eventId);

      if (error) throw error;

      toast({
        title: newStatus === 'verified' ? 'Payment approved' : 'Payment rejected',
        description: newStatus === 'verified' 
          ? 'Subscription has been activated' 
          : 'User has been notified',
      });

      setSelectedEvent(null);
      setReviewNotes('');
      loadPaymentEvents();
    } catch (error) {
      console.error('Error reviewing payment:', error);
      toast({
        title: 'Error processing review',
        description: 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_review':
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">
          <Clock className="h-3 w-3 mr-1" />
          Pending Review
        </Badge>;
      case 'verified':
        return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Verified
        </Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-500/20">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="text-sm text-muted-foreground">Loading payment events...</div>;
  }

  const pendingEvents = events.filter(e => e.status === 'pending_review');

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-3 px-2">Submitted</th>
              <th className="py-3 px-2">User</th>
              <th className="py-3 px-2">Plan</th>
              <th className="py-3 px-2">Amount</th>
              <th className="py-3 px-2">Method</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2">Flags</th>
              <th className="py-3 px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => {
              const subscription = subscriptions.get(event.subscription_id);
              return (
                <tr key={event.id} className="border-b hover:bg-muted/50">
                  <td className="py-3 px-2 text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(event.created_at), { addSuffix: true })}
                  </td>
                  <td className="py-3 px-2">
                    <div className="text-xs">
                      <div className="font-medium">{event.payer_name || 'Unknown'}</div>
                      <div className="text-muted-foreground">{subscription?.billing_email}</div>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <Badge variant="secondary" className="text-xs">
                      {subscription?.plan_name || 'Unknown'}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 font-medium">
                    ${subscription?.amount || 0}
                  </td>
                  <td className="py-3 px-2">
                    <Badge variant="outline" className="text-xs">
                      {event.method}
                    </Badge>
                  </td>
                  <td className="py-3 px-2">
                    {getStatusBadge(event.status)}
                  </td>
                  <td className="py-3 px-2">
                    {event.is_duplicate && (
                      <Badge variant="outline" className="bg-orange-500/10 text-orange-600 border-orange-500/20 text-xs">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Duplicate
                      </Badge>
                    )}
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedEvent(event)}
                        className="h-7 text-xs"
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        Review
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {events.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  No payment events found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {pendingEvents.length > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <span className="font-medium text-yellow-600">
                {pendingEvents.length} payment{pendingEvents.length > 1 ? 's' : ''} awaiting review
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Review Dialog */}
      <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Payment Event</DialogTitle>
            <DialogDescription>
              Verify the payment details and receipt before approving
            </DialogDescription>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-xs text-muted-foreground">Payer Name</Label>
                  <div className="font-medium">{selectedEvent.payer_name || 'N/A'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Method</Label>
                  <div className="font-medium">{selectedEvent.method}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Plan</Label>
                  <div className="font-medium">
                    {subscriptions.get(selectedEvent.subscription_id)?.plan_name || 'Unknown'}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Amount</Label>
                  <div className="font-medium">
                    ${subscriptions.get(selectedEvent.subscription_id)?.amount || 0}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Billing Name</Label>
                  <div className="font-medium">
                    {subscriptions.get(selectedEvent.subscription_id)?.billing_full_name || 'N/A'}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div>{getStatusBadge(selectedEvent.status)}</div>
                </div>
              </div>

              {selectedEvent.is_duplicate && (
                <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                  <div className="flex items-center gap-2 text-sm text-orange-600">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-medium">Warning: Duplicate receipt detected</span>
                  </div>
                  <p className="text-xs text-orange-600/80 mt-1">
                    This receipt file has been submitted multiple times. Verify this is not fraudulent.
                  </p>
                </div>
              )}

              {selectedEvent.notes && (
                <div>
                  <Label className="text-xs text-muted-foreground">User Notes</Label>
                  <div className="text-sm p-2 rounded bg-muted">{selectedEvent.notes}</div>
                </div>
              )}

              {selectedEvent.evidence_url && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">Receipt</Label>
                  <img 
                    src={selectedEvent.evidence_url} 
                    alt="Payment receipt" 
                    className="max-w-full rounded border"
                  />
                </div>
              )}

              {selectedEvent.status === 'pending_review' && (
                <>
                  <div>
                    <Label htmlFor="review-notes">Review Notes (Optional)</Label>
                    <Textarea
                      id="review-notes"
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      placeholder="Add any notes about this review..."
                      className="mt-1"
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2 justify-end pt-4">
                    <Button
                      variant="outline"
                      onClick={() => handleReview(selectedEvent.id, 'rejected')}
                      disabled={processing}
                      className="gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => handleReview(selectedEvent.id, 'verified')}
                      disabled={processing}
                      className="gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & Activate
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
