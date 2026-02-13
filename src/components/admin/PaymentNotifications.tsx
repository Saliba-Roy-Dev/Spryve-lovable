import { useEffect, useState, useCallback } from 'react';
import { Bell, X, CreditCard, AlertCircle, RefreshCw, Loader2, Check, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface DbNotification {
  id: string;
  user_id: string | null;
  audience: string;
  title: string;
  body: string | null;
  type: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

interface PaymentNotification {
  id: string;
  db_id?: string; // ID in the notifications table
  type: 'new_payment' | 'pending_review' | 'info' | 'success' | 'warning' | 'error';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  payment_id?: string;
  order_id?: string;
  link?: string;
}

export function PaymentNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<PaymentNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Load notifications from the database
  const loadNotifications = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Load persisted notifications from the notifications table
      const { data: dbNotifications, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (notifError) {
        console.error('[PaymentNotifications] Error loading notifications:', notifError);
        throw notifError;
      }

      if (dbNotifications && dbNotifications.length > 0) {
        const persistedNotifications: PaymentNotification[] = (dbNotifications as DbNotification[]).map(n => ({
          id: `db-${n.id}`,
          db_id: n.id,
          type: n.type as PaymentNotification['type'],
          title: n.title,
          description: n.body || '',
          timestamp: n.created_at,
          read: n.is_read,
          link: n.link || undefined,
        }));
        
        setNotifications(persistedNotifications);
      }

      // Also load recent pending payment events that might not be in notifications yet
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
        // Don't throw - just log and continue
      } else if (paymentEvents && paymentEvents.length > 0) {
        const eventNotifications: PaymentNotification[] = paymentEvents.map(event => ({
          id: `event-${event.id}`,
          type: 'pending_review',
          title: 'Payment Pending Review',
          description: `Manual payment submission for ${event.method}`,
          timestamp: event.created_at,
          read: false,
          payment_id: event.id
        }));

        setNotifications(prev => {
          const existingIds = new Set(prev.map(n => n.id));
          const newOnes = eventNotifications.filter(n => !existingIds.has(n.id));
          return [...newOnes, ...prev];
        });
      }
      
      // Also load recent Purpl payments
      const { data: purplPayments, error: purplError } = await supabase
        .from('payments')
        .select('*')
        .eq('provider', 'purpl')
        .gte('created_at', oneDayAgo)
        .order('created_at', { ascending: false })
        .limit(10);

      if (purplError) {
        console.error('[PaymentNotifications] Error loading purpl payments:', purplError);
      } else if (purplPayments && purplPayments.length > 0) {
        const purplNotifications: PaymentNotification[] = purplPayments.map(payment => ({
          id: `purpl-${payment.id}`,
          type: 'new_payment',
          title: payment.status === 'pending' ? 'Payment Pending' : 'Payment Received',
          description: `${(payment.metadata as any)?.plan_key || 'Premium'} plan - ${new Intl.NumberFormat('en-US', { style: 'currency', currency: (payment.currency || 'USD').toUpperCase(), minimumFractionDigits: 2 }).format(Number(payment.amount) / 100)}`,
          timestamp: payment.created_at || new Date().toISOString(),
          read: payment.status !== 'pending',
          order_id: payment.provider_payment_id || undefined
        }));

        setNotifications(prev => {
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
  }, [user]);

  useEffect(() => {
    loadNotifications();

    // Subscribe to real-time notifications
    const channel = supabase
      .channel('admin-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications'
        },
        (payload) => {
          const newNotif = payload.new as DbNotification;
          const notification: PaymentNotification = {
            id: `db-${newNotif.id}`,
            db_id: newNotif.id,
            type: newNotif.type as PaymentNotification['type'],
            title: newNotif.title,
            description: newNotif.body || '',
            timestamp: newNotif.created_at,
            read: newNotif.is_read,
            link: newNotif.link || undefined,
          };
          
          setNotifications(prev => [notification, ...prev.slice(0, 49)]);
          
          toast.info(newNotif.title, {
            description: newNotif.body || undefined,
          });
        }
      )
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
  }, [loadNotifications]);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  function handleNewPurplPayment(payment: any) {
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

  async function markAsRead(id: string, db_id?: string) {
    // Update local state
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );

    // Persist to database if it's a DB notification
    if (db_id) {
      try {
        const { error } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', db_id);
        
        if (error) {
          console.error('[PaymentNotifications] Failed to mark as read:', error);
        }
      } catch (err) {
        console.error('[PaymentNotifications] Error marking notification as read:', err);
      }
    }
  }

  async function markAllAsRead() {
    // Update local state
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );

    // Persist to database
    const dbNotificationIds = notifications
      .filter(n => n.db_id && !n.read)
      .map(n => n.db_id!);

    if (dbNotificationIds.length > 0) {
      try {
        const { error } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .in('id', dbNotificationIds);
        
        if (error) {
          console.error('[PaymentNotifications] Failed to mark all as read:', error);
        }
      } catch (err) {
        console.error('[PaymentNotifications] Error marking all as read:', err);
      }
    }
    
    toast.success('All notifications marked as read');
  }

  function handleNotificationClick(notification: PaymentNotification) {
    markAsRead(notification.id, notification.db_id);
    setOpen(false);

    if (notification.link) {
      navigate(notification.link);
    } else if (notification.type === 'pending_review') {
      navigate('/admin/pending-payments');
    } else if (notification.type === 'new_payment') {
      navigate('/admin/purpl-payments');
    }
  }

  function clearNotifications() {
    setNotifications([]);
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_payment':
      case 'success':
        return <CreditCard className="h-5 w-5" />;
      case 'pending_review':
      case 'warning':
        return <AlertCircle className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        >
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
                <CardTitle className="text-base">Notifications</CardTitle>
                <CardDescription className="text-xs">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                </CardDescription>
              </div>
              <div className="flex gap-1">
                {unreadCount > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={markAllAsRead}
                    className="h-8"
                  >
                    <CheckCheck className="h-4 w-4 me-1" />
                    Mark all read
                  </Button>
                )}
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={loadNotifications}
                  className="h-8 w-8"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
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
                <Button variant="outline" size="sm" onClick={loadNotifications}>
                  <RefreshCw className="h-4 w-4 me-2" />
                  Retry
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">No notifications yet</p>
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
                          {getNotificationIcon(notification.type)}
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
