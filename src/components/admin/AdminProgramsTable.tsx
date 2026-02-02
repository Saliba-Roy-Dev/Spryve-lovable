import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Search, Filter, Eye, Download, Archive, Pencil, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ProgramPreviewDialog } from './ProgramPreviewDialog';
import { ProgramEditDialog } from './ProgramEditDialog';
import { ProgramCreateDialog } from './ProgramCreateDialog';
import { logAdminAction } from '@/lib/admin-audit';
import { BulkImportPanel } from './BulkImportPanel';
import { RemoveAllButton } from './RemoveAllButton';
import { RestoreAllButton } from './RestoreAllButton';

interface Program {
  id: string;
  title: string;
  short_desc: string;
  slug: string;
  category: string;
  industry: string;
  location: string;
  is_public?: boolean;
  tags?: string[];
  deadline?: string;
  start_date?: string;
  created_at: string;
  updated_at: string;
  archived_at?: string | null;
  tier?: 'paid' | 'free_paid';
}

type ArchiveFilter = 'active' | 'archived' | 'all';

export default function AdminProgramsTable() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>('active');
  const [previewProgram, setPreviewProgram] = useState<Program | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editProgram, setEditProgram] = useState<Program | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    setLoading(true);
    try {
      const { data: programsData, error: programsError } = await supabase
        .from('programs')
        .select('*')
        .order('updated_at', { ascending: false });
      
      if (programsError) throw programsError;

      // Fetch visibility tiers for all programs
      const { data: visibilityData, error: visibilityError } = await supabase
        .from('program_visibility')
        .select('program_id, tier');

      if (visibilityError) console.error('Error loading visibility:', visibilityError);

      // Merge tier data with programs
      const visibilityMap = new Map(
        (visibilityData || []).map(v => [v.program_id, v.tier])
      );

      const enrichedPrograms = (programsData || []).map(p => ({
        ...p,
        tier: (visibilityMap.get(p.id) === 'both' || visibilityMap.get(p.id) === 'free') 
          ? 'free_paid' 
          : (visibilityMap.get(p.id) as 'paid' | 'free_paid' || 'free_paid')
      }));

      setPrograms(enrichedPrograms);
    } catch (error) {
      console.error('Error loading programs:', error);
      toast({
        title: "Error",
        description: "Failed to load programs. Please try again.",
        variant: "destructive",
      });
      setPrograms([]);
    }
    setLoading(false);
  };

  // Get unique categories and tags for filters
  const uniqueCategories = useMemo(() => {
    const categories = new Set(programs.map(p => p.category));
    return Array.from(categories).sort();
  }, [programs]);

  const uniqueTags = useMemo(() => {
    const tags = new Set(programs.flatMap(p => p.tags || []));
    return Array.from(tags).sort();
  }, [programs]);

  // Count active and archived
  const archivedCount = useMemo(() => programs.filter(p => p.archived_at).length, [programs]);
  const activeCount = useMemo(() => programs.filter(p => !p.archived_at).length, [programs]);

  // Filter programs
  const filteredPrograms = useMemo(() => {
    return programs.filter(program => {
      // Archive filter
      const matchesArchive = 
        archiveFilter === 'all' ||
        (archiveFilter === 'active' && !program.archived_at) ||
        (archiveFilter === 'archived' && program.archived_at);

      const matchesSearch = !searchTerm || 
        program.title.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = filterCategory === 'all' || program.category === filterCategory;
      
      const matchesTier = filterTier === 'all' || program.tier === filterTier;
      
      const matchesTag = filterTag === 'all' || 
        (program.tags && program.tags.includes(filterTag));

      return matchesArchive && matchesSearch && matchesCategory && matchesTier && matchesTag;
    });
  }, [programs, searchTerm, filterCategory, filterTier, filterTag, archiveFilter]);

  const updateVisibility = async (id: string, isPublic: boolean) => {
    try {
      const program = programs.find(p => p.id === id);
      if (!program) return;

      const { error } = await supabase
        .from('programs')
        .update({ is_public: isPublic })
        .eq('id', id);

      if (error) throw error;

      // Log with audit
      await logAdminAction(
        'update_program_visibility',
        'program',
        id,
        { is_public: isPublic },
        { is_public: program.is_public }
      );

      setPrograms((prev) =>
        prev.map((program) => (program.id === id ? { ...program, is_public: isPublic } : program))
      );
    } catch (error) {
      console.error('Error updating visibility:', error);
    }
  };

  const updateTags = async (id: string, tags: string[]) => {
    try {
      const program = programs.find(p => p.id === id);
      if (!program) return;

      const { error } = await supabase
        .from('programs')
        .update({ tags })
        .eq('id', id);

      if (error) throw error;

      // Log with audit
      await logAdminAction(
        'update_program_tags',
        'program',
        id,
        { tags },
        { tags: program.tags }
      );

      setPrograms((prev) =>
        prev.map((program) => (program.id === id ? { ...program, tags } : program))
      );
    } catch (error) {
      console.error('Error updating tags:', error);
    }
  };

  const updateTier = async (id: string, tier: 'paid' | 'free_paid') => {
    try {
      const program = programs.find(p => p.id === id);
      if (!program) return;

      const { error } = await supabase.rpc('set_program_tier', {
        p_program_id: id,
        p_tier: tier
      });

      if (error) throw error;

      // Log with audit
      await logAdminAction(
        'update_program_tier',
        'program',
        id,
        { tier },
        { tier: program.tier }
      );

      setPrograms((prev) =>
        prev.map((program) => (program.id === id ? { ...program, tier } : program))
      );
    } catch (error) {
      console.error('Error updating tier:', error);
    }
  };

  // Bulk actions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredPrograms.map(p => p.id)));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkVisibility = async (isPublic: boolean) => {
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('programs')
        .update({ is_public: isPublic })
        .in('id', ids);

      if (error) throw error;

      setPrograms((prev) =>
        prev.map((program) => 
          selectedIds.has(program.id) ? { ...program, is_public: isPublic } : program
        )
      );
      
      toast({
        title: "Success",
        description: `Updated visibility for ${ids.length} programs`,
      });
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Error bulk updating visibility:', error);
      toast({
        title: "Error",
        description: "Failed to update visibility",
        variant: "destructive",
      });
    }
  };

  const handleBulkTier = async (tier: 'paid' | 'free_paid') => {
    try {
      const ids = Array.from(selectedIds);
      
      for (const id of ids) {
        await supabase.rpc('set_program_tier', {
          p_program_id: id,
          p_tier: tier
        });
      }

      setPrograms((prev) =>
        prev.map((program) => 
          selectedIds.has(program.id) ? { ...program, tier } : program
        )
      );
      
      toast({
        title: "Success",
        description: `Updated tier for ${ids.length} programs`,
      });
      setSelectedIds(new Set());
    } catch (error) {
      console.error('Error bulk updating tier:', error);
      toast({
        title: "Error",
        description: "Failed to update tier",
        variant: "destructive",
      });
    }
  };

  const handleBulkArchive = async (archive: boolean) => {
    try {
      const ids = Array.from(selectedIds);
      const { error } = await supabase
        .from('programs')
        .update({ archived_at: archive ? new Date().toISOString() : null })
        .in('id', ids);

      if (error) throw error;

      // Remove archived from local state or update
      if (archive) {
        setPrograms((prev) => prev.filter((p) => !selectedIds.has(p.id)));
      }
      
      toast({
        title: "Success",
        description: `${archive ? 'Archived' : 'Unarchived'} ${ids.length} programs`,
      });
      setSelectedIds(new Set());
      loadPrograms();
    } catch (error) {
      console.error('Error bulk archiving:', error);
      toast({
        title: "Error",
        description: `Failed to ${archive ? 'archive' : 'unarchive'} programs`,
        variant: "destructive",
      });
    }
  };

  const exportToCSV = () => {
    const headers = ['Title', 'Category', 'Industry', 'Location', 'Public', 'Tier', 'Tags'];
    const rows = filteredPrograms.map(p => [
      p.title,
      p.category,
      p.industry,
      p.location,
      p.is_public ? 'Yes' : 'No',
      p.tier === 'free_paid' ? 'Free/Paid' : 'Paid Only',
      (p.tags || []).join('; ')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `programs-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: `Exported ${filteredPrograms.length} programs to CSV`,
    });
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
      <ProgramPreviewDialog
        program={previewProgram}
        open={previewOpen}
        onOpenChange={setPreviewOpen}
      />

      <ProgramEditDialog
        program={editProgram}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSave={(updatedProgram) => {
          setPrograms((prev) =>
            prev.map((p) => (p.id === updatedProgram.id ? { ...p, ...updatedProgram } : p))
          );
        }}
      />

      <ProgramCreateDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={loadPrograms}
      />

      <div className="border rounded-2xl p-6 space-y-4">
        {/* Header with Add New Button */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">All Programs</h2>
          <Button onClick={() => setCreateOpen(true)} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add New Program
          </Button>
        </div>

        {/* Bulk Import Panel */}
        <BulkImportPanel entityType="programs" onImportComplete={loadPrograms} />

        {/* Archive Status Tabs */}
        <Tabs value={archiveFilter} onValueChange={(v) => setArchiveFilter(v as ArchiveFilter)} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="active" className="flex items-center gap-2">
              Active
              <Badge variant="secondary" className="ml-1">{activeCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="archived" className="flex items-center gap-2">
              <Archive className="h-3 w-3" />
              Archived
              <Badge variant="secondary" className="ml-1">{archivedCount}</Badge>
            </TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Export, Remove All, and Restore All Buttons */}
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <RemoveAllButton entityType="programs" onRemoveComplete={loadPrograms} />
            <RestoreAllButton entityType="programs" onRestoreComplete={loadPrograms} />
          </div>
          <Button
            onClick={exportToCSV}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Search and Filters */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Filter className="h-5 w-5 text-muted-foreground" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {uniqueCategories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filterTier} onValueChange={setFilterTier}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by tier" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tiers</SelectItem>
              <SelectItem value="free_paid">Free/Paid</SelectItem>
              <SelectItem value="paid">Paid Only</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterTag} onValueChange={setFilterTag}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tags</SelectItem>
              {uniqueTags.map(tag => (
                <SelectItem key={tag} value={tag}>{tag}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg flex-wrap">
          <span className="text-sm font-medium">
            {selectedIds.size} selected
          </span>
          <div className="flex gap-2 ml-auto flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkArchive(true)}
            >
              Archive Selected
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkArchive(false)}
            >
              Unarchive Selected
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkVisibility(true)}
            >
              Make Public
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkVisibility(false)}
            >
              Make Private
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkTier('free_paid')}
            >
              Set Free/Paid
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkTier('paid')}
            >
              Set Paid Only
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSelectedIds(new Set())}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredPrograms.length} of {programs.length} programs
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2 pr-2">
                <Checkbox
                  checked={selectedIds.size === filteredPrograms.length && filteredPrograms.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </th>
              <th className="py-2">Title</th>
              <th className="py-2">Category</th>
              <th className="py-2">Public</th>
              <th className="py-2">Tier</th>
              <th className="py-2">Tags</th>
              <th className="py-2">Preview</th>
              <th className="py-2">Edit</th>
            </tr>
          </thead>
          <tbody>
            {filteredPrograms.map((program) => (
              <tr key={program.id} className="border-t">
                <td className="py-2 pr-2">
                  <Checkbox
                    checked={selectedIds.has(program.id)}
                    onCheckedChange={(checked) => handleSelectOne(program.id, checked as boolean)}
                  />
                </td>
                <td className="py-2 pr-2 truncate max-w-[200px]">
                  <div className="font-medium">{program.title}</div>
                  <div className="text-xs text-muted-foreground truncate">{program.short_desc}</div>
                </td>
                <td className="py-2 pr-2">
                  <Badge variant="outline">{program.category}</Badge>
                </td>
                <td className="py-2 pr-2">
                  <Checkbox
                    checked={program.is_public ?? false}
                    onCheckedChange={(checked) => updateVisibility(program.id, checked as boolean)}
                  />
                </td>
                <td className="py-2 pr-2">
                  <TierSelector
                    value={program.tier || 'free_paid'}
                    onChange={(tier) => updateTier(program.id, tier)}
                  />
                </td>
                <td className="py-2 pr-2">
                  <TagEditor
                    value={program.tags || []}
                    onChange={(tags) => updateTags(program.id, tags)}
                  />
                </td>
                <td className="py-2 pr-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setPreviewProgram(program);
                      setPreviewOpen(true);
                    }}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </td>
                <td className="py-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditProgram(program);
                      setEditOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredPrograms.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No programs found matching your filters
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
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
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
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddTag();
            }
          }}
          placeholder="Add tag"
          className="h-7 text-xs"
          autoFocus
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {value.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-xs">
            {tag}
            <button
              onClick={() => handleRemoveTag(tag)}
              className="ml-1 hover:text-destructive"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
}

// Tier Selector Component
function TierSelector({
  value,
  onChange,
}: {
  value: 'paid' | 'free_paid';
  onChange: (tier: 'paid' | 'free_paid') => void;
}) {
  return (
    <div className="flex gap-1">
      <Button
        size="sm"
        variant={value === 'free_paid' ? 'default' : 'outline'}
        onClick={() => onChange('free_paid')}
        className="h-7 text-xs px-2"
      >
        Free/Paid
      </Button>
      <Button
        size="sm"
        variant={value === 'paid' ? 'default' : 'outline'}
        onClick={() => onChange('paid')}
        className="h-7 text-xs px-2"
      >
        Paid
      </Button>
    </div>
  );
}
