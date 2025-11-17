import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Home, CreditCard, Webhook, Link2, Mail, Filter, X, Download, Edit, BarChart3, CheckSquare, Square, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import AdminGuard from '@/routes/AdminGuard';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow, format } from 'date-fns';
import { toast } from 'sonner';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAdminRole } from '@/hooks/useAdminRole';
import { ShieldAlert } from 'lucide-react';

interface PurplPayment {
  id: string;
  order_id: string;
  user_id: string;
  plan_key: string;
  amount_cents: number;
  currency: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  user_email?: string;
}

interface PaymentLink {
  order_id: string;
  user_id: string;
  plan_key: string;
  created_at: string;
  user_email?: string;
}

interface WebhookEvent {
  id: string;
  event_id: string;
  provider: string;
  order_id: string | null;
  payload: any;
  processed_at: string;
}

export default function AdminPurplPayments() {
  const [payments, setPayments] = useState<PurplPayment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<PurplPayment[]>([]);
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  
  // Filter states
  const [searchOrderId, setSearchOrderId] = useState('');
  const [searchEmail, setSearchEmail] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    loadData();
    
    // Subscribe to real-time updates
    const paymentsChannel = supabase
      .channel('purpl-payments-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payments_purpl' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_links' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'webhook_events' }, loadData)
      .subscribe();

    return () => {
      supabase.removeChannel(paymentsChannel);
    };
  }, []);

  // Apply filters whenever payments or filter values change
  useEffect(() => {
    let filtered = [...payments];

    if (searchOrderId) {
      filtered = filtered.filter(p => 
        p.order_id.toLowerCase().includes(searchOrderId.toLowerCase())
      );
    }

    if (searchEmail) {
      filtered = filtered.filter(p => 
        p.user_email?.toLowerCase().includes(searchEmail.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => 
        p.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (dateFrom) {
      filtered = filtered.filter(p => 
        new Date(p.created_at) >= new Date(dateFrom)
      );
    }

    if (dateTo) {
      const endDate = new Date(dateTo);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(p => 
        new Date(p.created_at) <= endDate
      );
    }

    setFilteredPayments(filtered);
  }, [payments, searchOrderId, searchEmail, statusFilter, dateFrom, dateTo]);

  async function loadData() {
    setLoading(true);
    try {
      // Fetch Purpl payments with user emails
      const { data: paymentsData, error: paymentsError } = await supabase
        .from('payments_purpl')
        .select('*')
        .order('created_at', { ascending: false });

      if (paymentsError) throw paymentsError;

      // Fetch user emails for payments
      const userIds = [...new Set(paymentsData?.map(p => p.user_id).filter(Boolean) as string[])];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, email')
        .in('id', userIds);

      const emailMap = new Map(profiles?.map(p => [p.id, p.email]) || []);
      const paymentsWithEmail = paymentsData?.map(p => ({
        ...p,
        user_email: p.user_id ? emailMap.get(p.user_id) : undefined
      })) || [];

      setPayments(paymentsWithEmail);

      // Fetch payment links
      const { data: linksData, error: linksError } = await supabase
        .from('payment_links')
        .select('*')
        .order('created_at', { ascending: false });

      if (linksError) throw linksError;

      const linksUserIds = [...new Set(linksData?.map(l => l.user_id) || [])];
      const { data: linksProfiles } = await supabase
        .from('profiles')
        .select('id, email')
        .in('id', linksUserIds);

      const linksEmailMap = new Map(linksProfiles?.map(p => [p.id, p.email]) || []);
      const linksWithEmail = linksData?.map(l => ({
        ...l,
        user_email: linksEmailMap.get(l.user_id)
      })) || [];

      setLinks(linksWithEmail);

      // Fetch webhook events
      const { data: webhooksData, error: webhooksError } = await supabase
        .from('webhook_events')
        .select('*')
        .eq('provider', 'purpl')
        .order('processed_at', { ascending: false })
        .limit(100);

      if (webhooksError) throw webhooksError;
      setWebhooks(webhooksData || []);

    } catch (error) {
      console.error('Error loading Purpl payments data:', error);
    } finally {
      setLoading(false);
    }
  }

  const clearFilters = () => {
    setSearchOrderId('');
    setSearchEmail('');
    setStatusFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const hasActiveFilters = searchOrderId || searchEmail || statusFilter !== 'all' || dateFrom || dateTo;

  async function handleResendEmail(payment: PurplPayment) {
    if (!payment.user_email) {
      toast.error('No email address found for this user');
      return;
    }

    if (payment.status.toLowerCase() !== 'paid' && payment.status.toLowerCase() !== 'success' && payment.status.toLowerCase() !== 'complete') {
      toast.error('Can only send emails for paid/successful transactions');
      return;
    }

    setSendingEmail(payment.id);

    try {
      const planNames = {
        monthly: "Monthly Premium",
        quarterly: "Quarterly Premium",
        yearly: "Annual Premium"
      };

      // Calculate expiry date based on plan
      const months = payment.plan_key === 'yearly' ? 12 : payment.plan_key === 'quarterly' ? 3 : 1;
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + months);

      const { error } = await supabase.functions.invoke('send-subscription-email', {
        body: {
          type: 'payment-confirmation',
          email: payment.user_email,
          userName: payment.user_email,
          planName: planNames[payment.plan_key as keyof typeof planNames] || payment.plan_key,
          amount: payment.amount_cents / 100,
          currency: payment.currency,
          expiryDate: expiryDate.toISOString()
        }
      });

      if (error) throw error;

      toast.success('Email notification sent successfully');
    } catch (error: any) {
      console.error('Error sending email:', error);
      toast.error(error.message || 'Failed to send email notification');
    } finally {
      setSendingEmail(null);
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      paid: 'default',
      success: 'default',
      complete: 'default',
      pending: 'secondary',
      failed: 'destructive',
      cancelled: 'outline',
    };
    
    return (
      <Badge variant={variants[status.toLowerCase()] || 'outline'}>
        {status}
      </Badge>
    );
  };

  return (
    <AdminGuard>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Purpl Payment Transactions</h1>
            <p className="text-sm text-muted-foreground">View all Purpl payments, links, and webhook events</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Admin Home
            </Link>
          </Button>
        </div>

        <Tabs defaultValue="payments" className="space-y-4">
          <TabsList>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="links" className="flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              Payment Links
            </TabsTrigger>
            <TabsTrigger value="webhooks" className="flex items-center gap-2">
              <Webhook className="h-4 w-4" />
              Webhook Events
            </TabsTrigger>
          </TabsList>

          <TabsContent value="payments">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Purpl Payments</CardTitle>
                <CardDescription>All payment transactions processed through Purpl</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Filters */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Filters</span>
                      {hasActiveFilters && (
                        <Badge variant="secondary">{filteredPayments.length} results</Badge>
                      )}
                    </div>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        <X className="h-4 w-4 mr-2" />
                        Clear filters
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                    <Input
                      placeholder="Search Order ID..."
                      value={searchOrderId}
                      onChange={(e) => setSearchOrderId(e.target.value)}
                    />
                    <Input
                      placeholder="Search Email..."
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                    />
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="date"
                      placeholder="From Date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                    <Input
                      type="date"
                      placeholder="To Date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </div>
                </div>

                {/* Table */}
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : filteredPayments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {hasActiveFilters ? 'No payments match your filters' : 'No payments found'}
                  </div>
                ) : (
                  <div className="rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Paid At</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPayments.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-mono text-xs">{payment.order_id}</TableCell>
                            <TableCell>
                              <div className="text-sm">{payment.user_email || 'Unknown'}</div>
                              <div className="text-xs text-muted-foreground font-mono">{payment.user_id?.slice(0, 8)}...</div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{payment.plan_key}</Badge>
                            </TableCell>
                            <TableCell>
                              {(payment.amount_cents / 100).toFixed(2)} {payment.currency}
                            </TableCell>
                            <TableCell>{getStatusBadge(payment.status)}</TableCell>
                            <TableCell className="text-xs">
                              {payment.paid_at ? (
                                <div>
                                  <div>{format(new Date(payment.paid_at), 'MMM d, yyyy')}</div>
                                  <div className="text-muted-foreground">{format(new Date(payment.paid_at), 'HH:mm')}</div>
                                </div>
                              ) : '-'}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(payment.created_at), { addSuffix: true })}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={sendingEmail === payment.id || !payment.user_email}
                                onClick={() => handleResendEmail(payment)}
                              >
                                <Mail className="h-4 w-4 mr-2" />
                                {sendingEmail === payment.id ? 'Sending...' : 'Send Email'}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="links">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Payment Links</CardTitle>
                <CardDescription>Links between orders and users</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : links.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No payment links found</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {links.map((link, idx) => (
                        <TableRow key={`${link.order_id}-${idx}`}>
                          <TableCell className="font-mono text-xs">{link.order_id}</TableCell>
                          <TableCell>
                            <div className="text-sm">{link.user_email || 'Unknown'}</div>
                            <div className="text-xs text-muted-foreground font-mono">{link.user_id.slice(0, 8)}...</div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{link.plan_key}</Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(link.created_at), { addSuffix: true })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="webhooks">
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Webhook Events</CardTitle>
                <CardDescription>Recent Purpl webhook events (last 100)</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading...</div>
                ) : webhooks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No webhook events found</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event ID</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Payload</TableHead>
                        <TableHead>Processed</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {webhooks.map((webhook) => (
                        <TableRow key={webhook.id}>
                          <TableCell className="font-mono text-xs">{webhook.event_id}</TableCell>
                          <TableCell className="font-mono text-xs">{webhook.order_id || '-'}</TableCell>
                          <TableCell>
                            <details className="cursor-pointer">
                              <summary className="text-xs text-muted-foreground">View payload</summary>
                              <pre className="text-xs mt-2 p-2 bg-muted rounded max-w-md overflow-auto">
                                {JSON.stringify(webhook.payload, null, 2)}
                              </pre>
                            </details>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(webhook.processed_at), { addSuffix: true })}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminGuard>
  );
}
