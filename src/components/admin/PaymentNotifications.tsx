import { useEffect, useState } from 'react';
import { Bell, X, CreditCard, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface PaymentNotification {
  id: string;
  type: 'new_payment' | 'pending_review';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  payment_id?: string;
  order_id?: string;
}

export function PaymentNotifications() {
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Load initial notifications from payment_events
    loadInitialNotifications();

    // Subscribe to real-time payment events
    // NOTE: Using 'payments' table with provider='purpl' filter instead of non-existent 'payments_purpl'
    const channel = supabase
      .channel('payment-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'payments',
          filter: 'provider=eq.purpl'
        },
        (payload) => {
          handleNewPurplPayment(payload.new);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'payment_events'
        },
        (payload) => {
          handleNewPaymentEvent(payload.new);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[PaymentNotifications] Real-time subscription active');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('[PaymentNotifications] Real-time subscription error');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  async function loadInitialNotifications() {
    setLoading(true);
    setError(null);
    
    try {
      // Get recent pending payment events (last 24 hours)
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      
      const { data: paymentEvents, error: eventsError } = await supabase
        .from('payment_events')
        .select('*')
        .eq('status', 'pending_review')
        .gte('created_at', oneDayAgo)
        .order('created_at', { ascending: false })
        .limit(10);

      if (eventsError) {
        console.error('[PaymentNotifications] Error loading payment_events:', eventsError);
        throw eventsError;
      }

      if (paymentEvents && paymentEvents.length > 0) {
        const newNotifications: PaymentNotification[] = paymentEvents.map(event => ({
          id: `event-${event.id}`,
          type: 'pending_review',
          title: 'Payment Pending Review',
          description: `Manual payment submission for ${event.method}`,
          timestamp: event.created_at,
          read: false,
          payment_id: event.id
        }));

        setNotifications(prev => [...newNotifications, ...prev]);
      }
      
      // Also load recent Purpl payments from the payments table
      const { data: purplPayments, error: purplError } = await supabase
        .from('payments')
        .select('*')
        .eq('provider', 'purpl')
        .gte('created_at', oneDayAgo)
        .order('created_at', { ascending: false })
        .limit(10);

      if (purplError) {
        console.error('[PaymentNotifications] Error loading purpl payments:', purplError);
        // Don't throw - just log and continue
      } else if (purplPayments && purplPayments.length > 0) {
        const purplNotifications: PaymentNotification[] = purplPayments.map(payment => ({
          id: `purpl-${payment.id}`,
          type: 'new_payment',
          title: payment.status === 'pending' ? 'Payment Pending' : 'Payment Received',
          description: `${(payment.metadata as any)?.plan_key || 'Premium'} plan - ${payment.currency} ${payment.amount}`,
          timestamp: payment.created_at,
          read: payment.status !== 'pending',
          order_id: payment.provider_payment_id || undefined
        }));

        setNotifications(prev => {
          // Avoid duplicates
          const existingIds = new Set(prev.map(n => n.id));
          const newOnes = purplNotifications.filter(n => !existingIds.has(n.id));
          return [...newOnes, ...prev];
        });
      }
    } catch (err: any) {
      console.error('[PaymentNotifications] Error loading notifications:', err);
      setError(err.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }

  function handleNewPurplPayment(payment: any) {
    // Handle payments from the unified 'payments' table (provider=purpl)
    const metadata = payment.metadata || {};
    const amount = payment.amount || 0;
    const currency = payment.currency || 'USD';
    
    const notification: PaymentNotification = {
      id: `purpl-${payment.id}`,
      type: 'new_payment',
      title: 'New Purpl Payment',
      description: `${metadata.plan_key || 'Premium'} plan - ${currency} ${amount}`,
      timestamp: payment.created_at,
      read: false,
      order_id: payment.provider_payment_id || payment.purpl_order_id
    };

    setNotifications(prev => [notification, ...prev.slice(0, 49)]);
    
    toast.success('New Purpl payment received', {
      description: notification.description,
    });
  }

  function handleNewPaymentEvent(event: any) {
    if (event.status !== 'pending_review') return;

    const notification: PaymentNotification = {
      id: `event-${event.id}`,
      type: 'pending_review',
      title: 'Payment Requires Review',
      description: `Manual payment submission via ${event.method}`,
      timestamp: event.created_at,
      read: false,
      payment_id: event.id
    };

    setNotifications(prev => [notification, ...prev.slice(0, 49)]);
    
    toast.info('New payment requires review', {
      description: notification.description,
    });
  }

  function markAsRead(id: string) {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }

  function markAllAsRead() {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  }

  function handleNotificationClick(notification: PaymentNotification) {
    markAsRead(notification.id);
    setOpen(false);

    if (notification.type === 'pending_review') {
      navigate('/admin/payment-verification');
    } else if (notification.type === 'new_payment') {
      navigate('/admin/purpl-payments');
    }
  }

  function clearNotifications() {
    setNotifications([]);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <Card className="border-0 shadow-none">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Payment Notifications</CardTitle>
                <CardDescription className="text-xs">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                </CardDescription>
              </div>
              {notifications.length > 0 && (
                <div className="flex gap-2">
                  {unreadCount > 0 && (
                    <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                      Mark all read
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={clearNotifications}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">Loading notifications...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                <p className="text-sm text-muted-foreground mb-4">{error}</p>
                <Button variant="outline" size="sm" onClick={loadInitialNotifications}>
                  <RefreshCw className="h-4 w-4 me-2" />
                  Retry
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">No notifications</p>
              </div>
            ) : (
              <ScrollArea className="h-96">
                <div className="divide-y">
                  {notifications.map((notification) => (
                    <button
                      key={notification.id}
                      onClick={() => handleNotificationClick(notification)}
                      className={`w-full text-left p-4 hover:bg-muted/50 transition-colors ${
                        !notification.read ? 'bg-primary/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`mt-1 ${notification.read ? 'text-muted-foreground' : 'text-primary'}`}>
                          {notification.type === 'new_payment' ? (
                            <CreditCard className="h-5 w-5" />
                          ) : (
                            <AlertCircle className="h-5 w-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className={`text-sm font-medium truncate ${
                              !notification.read ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {notification.title}
                            </p>
                            {!notification.read && (
                              <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                            {notification.description}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}
