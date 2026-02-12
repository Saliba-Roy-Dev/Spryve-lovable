import React, { useState } from 'react';
import { Webhook, Trash2, Edit, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface WebhookEvent {
  id: string;
  event_id: string;
  provider: string;
  order_id: string | null;
  payload: any;
  processed_at: string;
  event_type?: string;
  merchant_reference?: string;
  received_at?: string;
  status?: string;
  notes?: string;
}

interface WebhookEventsTabProps {
  webhooks: WebhookEvent[];
  loading: boolean;
  onRefresh: () => void;
}

export default function WebhookEventsTab({ webhooks, loading, onRefresh }: WebhookEventsTabProps) {
  const [editingWebhook, setEditingWebhook] = useState<WebhookEvent | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  const filtered = webhooks.filter(w => {
    if (!searchFilter) return true;
    const q = searchFilter.toLowerCase();
    return (
      w.event_id?.toLowerCase().includes(q) ||
      w.order_id?.toLowerCase().includes(q) ||
      w.event_type?.toLowerCase().includes(q) ||
      w.merchant_reference?.toLowerCase().includes(q) ||
      w.notes?.toLowerCase().includes(q)
    );
  });

  async function handleSaveEdit() {
    if (!editingWebhook) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('webhook_events')
        .update({ notes: editNotes, status: editStatus } as any)
        .eq('id', editingWebhook.id)
        .select();

      if (error) throw error;
      toast.success('Webhook event updated');
      setEditingWebhook(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const { error } = await supabase
        .from('webhook_events')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Webhook event deleted');
      setConfirmDeleteId(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete');
    } finally {
      setDeletingId(null);
    }
  }

  function openEdit(webhook: WebhookEvent) {
    setEditingWebhook(webhook);
    setEditNotes(webhook.notes || '');
    setEditStatus(webhook.status || 'processed');
  }

  const getStatusBadge = (status?: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      processed: 'default',
      unmatched: 'secondary',
      failed: 'destructive',
      ignored: 'outline',
    };
    return <Badge variant={variants[status || ''] || 'outline'}>{status || 'unknown'}</Badge>;
  };

  return (
    <>
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            Webhook Events
          </CardTitle>
          <CardDescription>Recent Purpl webhook events (last 100) — edit notes/status or delete</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by event ID, order ID, type, reference..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="max-w-md"
          />

          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              {searchFilter ? 'No matching webhook events' : 'No webhook events found'}
            </div>
          ) : (
            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event ID</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((webhook) => (
                    <TableRow key={webhook.id}>
                      <TableCell className="font-mono text-xs max-w-[120px] truncate">{webhook.event_id}</TableCell>
                      <TableCell className="font-mono text-xs max-w-[120px] truncate">{webhook.order_id || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{webhook.event_type || 'unknown'}</Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs max-w-[100px] truncate">{webhook.merchant_reference || '-'}</TableCell>
                      <TableCell>{getStatusBadge(webhook.status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[150px] truncate">
                        {webhook.notes || '-'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(webhook.received_at || webhook.processed_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(webhook)}>
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        {confirmDeleteId === webhook.id ? (
                          <>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(webhook.id)} disabled={deletingId === webhook.id}>
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteId(null)}>
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteId(webhook.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Payload viewer for any row */}
          {filtered.length > 0 && (
            <details className="mt-4 cursor-pointer">
              <summary className="text-xs text-muted-foreground">Expand to view raw payloads</summary>
              <div className="mt-2 space-y-2">
                {filtered.slice(0, 10).map(w => (
                  <div key={w.id} className="text-xs">
                    <span className="font-mono font-semibold">{w.event_id}:</span>
                    <pre className="p-2 bg-muted rounded max-h-40 overflow-auto mt-1">
                      {JSON.stringify(w.payload, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            </details>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingWebhook} onOpenChange={(open) => !open && setEditingWebhook(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Webhook Event</DialogTitle>
            <DialogDescription>
              Update status and notes for event: {editingWebhook?.event_id}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="processed">Processed</SelectItem>
                  <SelectItem value="unmatched">Unmatched</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="ignored">Ignored</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Add admin notes about this webhook event..."
                rows={3}
              />
            </div>
            {editingWebhook && (
              <details className="cursor-pointer">
                <summary className="text-xs text-muted-foreground">View payload</summary>
                <pre className="text-xs mt-2 p-2 bg-muted rounded max-h-48 overflow-auto">
                  {JSON.stringify(editingWebhook.payload, null, 2)}
                </pre>
              </details>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingWebhook(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
