import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Search, Filter, Eye, Download, Archive, Pencil, Plus, Trash2, RotateCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ResourcePreviewDialog } from './ResourcePreviewDialog';
import { ResourceEditDialog } from './ResourceEditDialog';
import { ResourceCreateDialog } from './ResourceCreateDialog';
import { logAdminAction } from '@/lib/admin-audit';
import { logAuditAction } from '@/lib/admin-audit-log';
import { BulkImportPanel } from './BulkImportPanel';
import { RemoveAllButton } from './RemoveAllButton';
import { RestoreAllButton } from './RestoreAllButton';
import { TrashConfirmDialog } from './TrashConfirmDialog';

interface Resource {
  id: string;
  title: string;
  short_desc: string;
  slug: string;
  logo_url?: string;
  kind: string;
  external_url: string;
  is_public?: boolean;
  tags?: string[];
  industry?: string;
  industries?: string[];
  created_at: string;
  updated_at: string;
  archived_at?: string | null;
  deleted_at?: string | null;
  deleted_by?: string | null;
  tier?: 'paid' | 'free_paid';
}

type ViewFilter = 'active' | 'archived' | 'trash' | 'all';

export default function AdminResourcesTable() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [viewFilter, setViewFilter] = useState<ViewFilter>('active');
  const [previewResource, setPreviewResource] = useState<Resource | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editResource, setEditResource] = useState<Resource | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { toast } = useToast();

  // Confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'soft_delete' | 'permanent_delete' | 'restore'>('soft_delete');
  const [confirmTargetIds, setConfirmTargetIds] = useState<string[]>([]);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('get_all_resources_admin', { p_industries: null });
      if (error) throw error;
      setResources((data || []) as Resource[]);
    } catch (error) {
      console.error('Error loading resources:', error);
      toast({ title: "Error", description: "Failed to load resources.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const uniqueTypes = useMemo(() => {
    const types = new Set(resources.map(r => r.kind));
    return Array.from(types).sort();
  }, [resources]);

  const uniqueTags = useMemo(() => {
    const tags = new Set(resources.flatMap(r => r.tags || []));
    return Array.from(tags).sort();
  }, [resources]);

  const activeCount = useMemo(() => resources.filter(r => !r.archived_at && !r.deleted_at).length, [resources]);
  const archivedCount = useMemo(() => resources.filter(r => r.archived_at && !r.deleted_at).length, [resources]);
  const trashCount = useMemo(() => resources.filter(r => r.deleted_at).length, [resources]);

  const filteredResources = useMemo(() => {
    return resources.filter(resource => {
      const matchesView =
        viewFilter === 'all' ||
        (viewFilter === 'active' && !resource.archived_at && !resource.deleted_at) ||
        (viewFilter === 'archived' && resource.archived_at && !resource.deleted_at) ||
        (viewFilter === 'trash' && !!resource.deleted_at);

      const matchesSearch = !searchTerm || resource.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || resource.kind === filterType;
      const matchesTier = filterTier === 'all' || resource.tier === filterTier;
      const matchesTag = filterTag === 'all' || (resource.tags && resource.tags.includes(filterTag));

      return matchesView && matchesSearch && matchesType && matchesTier && matchesTag;
    });
  }, [resources, searchTerm, filterType, filterTier, filterTag, viewFilter]);

  const openConfirm = (action: 'soft_delete' | 'permanent_delete' | 'restore', ids: string[]) => {
    setConfirmAction(action);
    setConfirmTargetIds(ids);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setConfirmLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (confirmAction === 'soft_delete') {
        const { data, error } = await supabase
          .from('resources')
          .update({ deleted_at: new Date().toISOString(), deleted_by: user.id })
          .in('id', confirmTargetIds)
          .select('id, deleted_at');
        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error('Trash failed: no rows updated. Check permissions.');
        }
        await logAuditAction('soft_delete', 'resource', confirmTargetIds);
        toast({ title: "Moved to Trash", description: `${data.length} resource(s) moved to trash.` });
      } else if (confirmAction === 'restore') {
        const { data, error } = await supabase
          .from('resources')
          .update({ deleted_at: null, deleted_by: null })
          .in('id', confirmTargetIds)
          .select('id');
        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error('Restore failed: no rows updated. Check permissions.');
        }
        await logAuditAction('restore', 'resource', confirmTargetIds);
        toast({ title: "Restored", description: `${data.length} resource(s) restored.` });
      } else if (confirmAction === 'permanent_delete') {
        const { data, error } = await supabase
          .from('resources')
          .delete()
          .in('id', confirmTargetIds)
          .select('id');
        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error('Delete failed: no rows deleted. Check permissions.');
        }
        await logAuditAction('permanent_delete', 'resource', confirmTargetIds);
        toast({ title: "Permanently Deleted", description: `${data.length} resource(s) permanently deleted.` });
      }

      setConfirmOpen(false);
      setSelectedIds(new Set());
      await loadResources();
    } catch (error: any) {
      console.error('Action error:', error);
      const message = error?.message || 'Unknown error';
      const isPermission = message.includes('permission') || message.includes('policy') || message.includes('RLS');
      toast({
        title: "Error",
        description: isPermission ? "You do not have permission to perform this action." : message,
        variant: "destructive"
      });
    } finally {
      setConfirmLoading(false);
    }
  };

  const updateVisibility = async (id: string, isPublic: boolean) => {
    try {
      const resource = resources.find(r => r.id === id);
      if (!resource) return;
      const { error } = await supabase.from('resources').update({ is_public: isPublic }).eq('id', id);
      if (error) throw error;
      await logAdminAction('update_resource_visibility', 'resource', id, { is_public: isPublic }, { is_public: resource.is_public });
      setResources(prev => prev.map(r => r.id === id ? { ...r, is_public: isPublic } : r));
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const updateTags = async (id: string, tags: string[]) => {
    try {
      const resource = resources.find(r => r.id === id);
      if (!resource) return;
      const { error } = await supabase.from('resources').update({ tags }).eq('id', id);
      if (error) throw error;
      await logAdminAction('update_resource_tags', 'resource', id, { tags }, { tags: resource.tags });
      setResources(prev => prev.map(r => r.id === id ? { ...r, tags } : r));
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  const updateTier = async (id: string, tier: 'paid' | 'free_paid') => {
    try {
      const resource = resources.find(r => r.id === id);
      if (!resource) return;
      const { error } = await supabase.rpc('set_resource_tier', { p_resource_id: id, p_tier: tier });
      if (error) throw error;
      await logAdminAction('update_resource_tier', 'resource', id, { tier }, { tier: resource.tier });
      setResources(prev => prev.map(r => r.id === id ? { ...r, tier } : r));
    } catch (error) {
      console.error('Error updating tier:', error);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(filteredResources.map(r => r.id)) : new Set());
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const s = new Set(selectedIds);
    checked ? s.add(id) : s.delete(id);
    setSelectedIds(s);
  };

  const handleBulkVisibility = async (isPublic: boolean) => {
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase.from('resources').update({ is_public: isPublic }).in('id', ids);
      if (error) throw error;
      setResources(prev => prev.map(r => selectedIds.has(r.id) ? { ...r, is_public: isPublic } : r));
      toast({ title: "Success", description: `Updated visibility for ${ids.length} resources` });
      setSelectedIds(new Set());
    } catch (error) {
      toast({ title: "Error", description: "Failed to update visibility", variant: "destructive" });
    }
  };

  const handleBulkTier = async (tier: 'paid' | 'free_paid') => {
    try {
      const ids = Array.from(selectedIds);
      for (const id of ids) {
        await supabase.rpc('set_resource_tier', { p_resource_id: id, p_tier: tier });
      }
      setResources(prev => prev.map(r => selectedIds.has(r.id) ? { ...r, tier } : r));
      toast({ title: "Success", description: `Updated tier for ${ids.length} resources` });
      setSelectedIds(new Set());
    } catch (error) {
      toast({ title: "Error", description: "Failed to update tier", variant: "destructive" });
    }
  };

  const handleBulkArchive = async (archive: boolean) => {
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('resources')
        .update({ archived_at: archive ? new Date().toISOString() : null })
        .in('id', ids);
      if (error) throw error;
      toast({ title: "Success", description: `${archive ? 'Archived' : 'Unarchived'} ${ids.length} resources` });
      setSelectedIds(new Set());
      loadResources();
    } catch (error) {
      toast({ title: "Error", description: `Failed to ${archive ? 'archive' : 'unarchive'} resources`, variant: "destructive" });
    }
  };

  const exportToCSV = () => {
    const headers = ['Title', 'Type', 'Public', 'Tier', 'Tags', 'URL'];
    const rows = filteredResources.map(r => [
      r.title, r.kind, r.is_public ? 'Yes' : 'No',
      r.tier === 'free_paid' ? 'Free/Paid' : 'Paid Only',
      (r.tags || []).join('; '), r.external_url
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resources-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Success", description: `Exported ${filteredResources.length} resources to CSV` });
  };

  const isTrashView = viewFilter === 'trash';

  const confirmDialogProps = {
    soft_delete: {
      title: 'Move to Trash?',
      description: 'You can restore these items later from the Trash tab.',
      confirmLabel: 'Move to Trash',
      variant: 'soft' as const,
    },
    restore: {
      title: 'Restore Item(s)?',
      description: 'These items will be moved back to the main list.',
      confirmLabel: 'Restore',
      variant: 'restore' as const,
    },
    permanent_delete: {
      title: 'Permanently Delete?',
      description: 'This action cannot be undone. All associated data will be removed.',
      confirmLabel: 'Delete Forever',
      variant: 'permanent' as const,
    },
  };

  if (loading) {
    return (
      <div className="border rounded-2xl p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <TrashConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        onConfirm={handleConfirm}
        isLoading={confirmLoading}
        count={confirmTargetIds.length}
        {...confirmDialogProps[confirmAction]}
      />

      <ResourcePreviewDialog resource={previewResource} open={previewOpen} onOpenChange={setPreviewOpen} />
      <ResourceEditDialog
        resource={editResource}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={(updatedResource) => {
          setResources(prev => prev.map(r => r.id === updatedResource.id ? { ...r, ...updatedResource } : r));
        }}
      />
      <ResourceCreateDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={loadResources} />

      <div className="border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Resources</h2>
          <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add New Resource
          </Button>
        </div>

        <BulkImportPanel entityType="resources" onImportComplete={loadResources} />

        {/* View Tabs */}
        <Tabs value={viewFilter} onValueChange={(v) => { setViewFilter(v as ViewFilter); setSelectedIds(new Set()); }} className="w-full">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="active" className="flex items-center gap-1">
              Active
              <Badge variant="secondary" className="ml-1">{activeCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="archived" className="flex items-center gap-1">
              <Archive className="h-3 w-3" />
              Archived
              <Badge variant="secondary" className="ml-1">{archivedCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="trash" className="flex items-center gap-1">
              <Trash2 className="h-3 w-3" />
              Trash
              <Badge variant="secondary" className="ml-1">{trashCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <RemoveAllButton entityType="resources" onRemoveComplete={loadResources} />
            <RestoreAllButton entityType="resources" onRestoreComplete={loadResources} />
          </div>
          <Button onClick={exportToCSV} variant="outline" size="sm" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Filter className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger><SelectValue placeholder="Filter by type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {uniqueTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterTier} onValueChange={setFilterTier}>
              <SelectTrigger><SelectValue placeholder="Filter by tier" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="free_paid">Free/Paid</SelectItem>
                <SelectItem value="paid">Paid Only</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterTag} onValueChange={setFilterTag}>
              <SelectTrigger><SelectValue placeholder="Filter by tag" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tags</SelectItem>
                {uniqueTags.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Selection Action Bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg flex-wrap">
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <div className="flex gap-2 ml-auto flex-wrap">
              {isTrashView ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => openConfirm('restore', Array.from(selectedIds))}>
                    <RotateCcw className="h-3 w-3 mr-1" /> Restore
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => openConfirm('permanent_delete', Array.from(selectedIds))}>
                    <Trash2 className="h-3 w-3 mr-1" /> Delete Forever
                  </Button>
                </>
              ) : (
                <>
                  <Button size="sm" variant="outline" onClick={() => openConfirm('soft_delete', Array.from(selectedIds))}>
                    <Trash2 className="h-3 w-3 mr-1" /> Move to Trash
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkArchive(true)}>Archive Selected</Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkArchive(false)}>Unarchive Selected</Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkVisibility(true)}>Make Public</Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkVisibility(false)}>Make Private</Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkTier('free_paid')}>Set Free/Paid</Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkTier('paid')}>Set Paid Only</Button>
                </>
              )}
              <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>Clear</Button>
            </div>
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          Showing {filteredResources.length} of {resources.length} resources
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-2">
                  <Checkbox
                    checked={selectedIds.size === filteredResources.length && filteredResources.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
                <th className="py-2">Title</th>
                <th className="py-2">Type</th>
                {!isTrashView && <th className="py-2">Public</th>}
                {!isTrashView && <th className="py-2">Tier</th>}
                {!isTrashView && <th className="py-2">Tags</th>}
                {isTrashView && <th className="py-2">Deleted</th>}
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredResources.map((resource) => (
                <tr key={resource.id} className="border-t">
                  <td className="py-2 pr-2">
                    <Checkbox
                      checked={selectedIds.has(resource.id)}
                      onCheckedChange={(checked) => handleSelectOne(resource.id, checked as boolean)}
                    />
                  </td>
                  <td className="py-2 pr-2 truncate max-w-[200px]">
                    <div className="font-medium">{resource.title}</div>
                    <div className="text-xs text-muted-foreground truncate">{resource.short_desc}</div>
                  </td>
                  <td className="py-2 pr-2">
                    <Badge variant="outline">{resource.kind}</Badge>
                  </td>
                  {!isTrashView && (
                    <>
                      <td className="py-2 pr-2">
                        <Checkbox
                          checked={resource.is_public ?? false}
                          onCheckedChange={(checked) => updateVisibility(resource.id, checked as boolean)}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <TierSelector value={resource.tier || 'free_paid'} onChange={(tier) => updateTier(resource.id, tier)} />
                      </td>
                      <td className="py-2 pr-2">
                        <TagEditor value={resource.tags || []} onChange={(tags) => updateTags(resource.id, tags)} />
                      </td>
                    </>
                  )}
                  {isTrashView && (
                    <td className="py-2 pr-2 text-xs text-muted-foreground">
                      {resource.deleted_at ? new Date(resource.deleted_at).toLocaleDateString() : '—'}
                    </td>
                  )}
                  <td className="py-2">
                    <div className="flex items-center gap-1">
                      {isTrashView ? (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => openConfirm('restore', [resource.id])}>
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => openConfirm('permanent_delete', [resource.id])}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => { setPreviewResource(resource); setPreviewOpen(true); }}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => { setEditResource(resource); setEditOpen(true); }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => openConfirm('soft_delete', [resource.id])}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" asChild>
                            <a href={resource.external_url} target="_blank" rel="noopener noreferrer">View</a>
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredResources.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              {isTrashView ? 'Trash is empty' : 'No resources found matching your filters'}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Tag Editor Component
function TagEditor({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const [newTag, setNewTag] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const handleAddTag = () => {
    if (newTag.trim() && !value.includes(newTag.trim())) {
      onChange([...value, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  if (!isEditing) {
    return (
      <div className="flex flex-wrap gap-1" onClick={() => setIsEditing(true)}>
        {value.length === 0 ? (
          <span className="text-xs text-muted-foreground cursor-pointer">Click to add tags</span>
        ) : (
          value.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
          ))
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1" onBlur={() => setIsEditing(false)}>
      <div className="flex gap-1">
        <Input
          size={1}
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
          placeholder="Add tag"
          className="h-7 text-xs"
          autoFocus
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {value.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-xs">
            {tag}
            <button onClick={() => handleRemoveTag(tag)} className="ml-1 hover:text-destructive">
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}

// Tier Selector Component
function TierSelector({ value, onChange }: { value: 'paid' | 'free_paid'; onChange: (tier: 'paid' | 'free_paid') => void }) {
  return (
    <div className="flex gap-1">
      <Button size="sm" variant={value === 'free_paid' ? 'default' : 'outline'} onClick={() => onChange('free_paid')} className="h-7 text-xs px-2">
        Free/Paid
      </Button>
      <Button size="sm" variant={value === 'paid' ? 'default' : 'outline'} onClick={() => onChange('paid')} className="h-7 text-xs px-2">
        Paid
      </Button>
    </div>
  );
}
