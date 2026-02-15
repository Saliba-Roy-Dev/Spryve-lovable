import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, X, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { logAdminAction } from '@/lib/admin-audit';
import { validateUrl } from '@/lib/url-validation';

interface Program {
  id: string;
  title: string;
  short_desc: string;
  description?: string;
  slug: string;
  category: string;
  industry: string;
  sub_industry?: string;
  location: string;
  logo_url?: string;
  cover_url?: string;
  deadline?: string;
  application_deadline?: string | null;
  deadline_tba?: boolean;
  deadline_status?: string | null;
  start_date?: string;
  is_public?: boolean;
  tags?: string[];
  'Link to apply'?: string;
  tier?: 'paid' | 'free_paid';
}

interface ProgramEditDialogProps {
  program: Program | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (program: Program) => void;
}

const PROGRAM_CATEGORIES = [
  'Accelerator',
  'Incubator',
  'Competition',
  'Grant',
  'Fellowship',
  'Bootcamp',
  'Mentorship',
  'Other',
];

const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Education',
  'E-commerce',
  'Agriculture',
  'Energy',
  'Manufacturing',
  'Real Estate',
  'Media',
  'Transportation',
  'Food & Beverage',
  'Other',
];

export function ProgramEditDialog({ program, open, onOpenChange, onSave }: ProgramEditDialogProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [newTag, setNewTag] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    short_desc: '',
    description: '',
    category: '',
    industry: '',
    sub_industry: '',
    location: '',
    logo_url: '',
    cover_url: '',
    application_deadline: '',
    deadline_tba: false,
    deadline_status: '',
    start_date: '',
    is_public: true,
    tags: [] as string[],
    link_to_apply: '',
  });

  // Reset form when program changes
  useEffect(() => {
    if (program) {
      // Convert ISO timestamp to YYYY-MM-DD for date input
      let deadlineDateStr = '';
      if (program.application_deadline) {
        try {
          const d = new Date(program.application_deadline);
          if (!isNaN(d.getTime())) {
            deadlineDateStr = d.toISOString().split('T')[0];
          }
        } catch {}
      }
      setFormData({
        title: program.title || '',
        short_desc: program.short_desc || '',
        description: program.description || '',
        category: program.category || '',
        industry: program.industry || '',
        sub_industry: program.sub_industry || '',
        location: program.location || '',
        logo_url: program.logo_url || '',
        cover_url: program.cover_url || '',
        application_deadline: deadlineDateStr,
        deadline_tba: program.deadline_tba ?? false,
        deadline_status: program.deadline_status || '',
        start_date: program.start_date || '',
        is_public: program.is_public ?? true,
        tags: program.tags || [],
        link_to_apply: program['Link to apply'] || '',
      });
      setUrlError(null);
    }
  }, [program]);

  const handleUrlChange = (url: string) => {
    setFormData(prev => ({ ...prev, link_to_apply: url }));
    
    if (url.trim()) {
      const result = validateUrl(url);
      setUrlError(result.isValid ? null : result.error || null);
    } else {
      // URL is optional for programs
      setUrlError(null);
    }
  };

  const handleAddTag = () => {
    const tag = newTag.trim();
    if (tag && !formData.tags.includes(tag)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tagToRemove),
    }));
  };

  const handleSave = async () => {
    if (!program) return;

    // Validate URL if provided
    if (formData.link_to_apply.trim()) {
      const urlResult = validateUrl(formData.link_to_apply);
      if (!urlResult.isValid) {
        setUrlError(urlResult.error || 'Invalid URL');
        return;
      }
    }

    setSaving(true);
    try {
      const updates: Record<string, any> = {
        title: formData.title.trim(),
        short_desc: formData.short_desc.trim(),
        description: formData.description.trim() || null,
        category: formData.category,
        industry: formData.industry,
        sub_industry: formData.sub_industry.trim() || null,
        location: formData.location.trim(),
        logo_url: formData.logo_url.trim() || null,
        cover_url: formData.cover_url.trim() || null,
        application_deadline: formData.deadline_tba ? null : (formData.application_deadline.trim() || null),
        deadline_tba: formData.deadline_tba,
        deadline_status: formData.deadline_tba ? null : (formData.deadline_status.trim() || null),
        start_date: formData.start_date.trim() || null,
        is_public: formData.is_public,
        tags: formData.tags,
        'Link to apply': formData.link_to_apply.trim() || null,
        updated_at: new Date().toISOString(),
      };

      console.log('[AdminSave] Updating program', { id: program.id, filter: `.eq('id', '${program.id}')` });

      const { data: savedRow, error } = await supabase
        .from('programs')
        .update(updates)
        .eq('id', program.id)
        .select('application_deadline, deadline_tba, deadline_status')
        .maybeSingle();

      if (error) {
        if (error.message?.includes('row-level security')) {
          throw new Error('Not authorized to update this program');
        }
        throw error;
      }

      if (!savedRow) {
        console.warn('[AdminSave] Update returned 0 rows for id:', program.id);
        throw new Error('Update failed: program not found or not authorized');
      }

      console.log('[AdminSave] Update returned 1 row', savedRow);

      // Log the action
      await logAdminAction(
        'update_program',
        'program',
        program.id,
        updates,
        {
          title: program.title,
          short_desc: program.short_desc,
          description: program.description,
          category: program.category,
          industry: program.industry,
          location: program.location,
          is_public: program.is_public,
          tags: program.tags,
          'Link to apply': program['Link to apply'],
        }
      );

      toast({
        title: 'Saved',
        description: `DB returned: application_deadline=${savedRow?.application_deadline ?? 'null'}, deadline_tba=${savedRow?.deadline_tba}, deadline_status=${savedRow?.deadline_status ?? 'null'}`,
      });

      onSave({
        ...program,
        ...updates,
        application_deadline: savedRow?.application_deadline,
        deadline_tba: savedRow?.deadline_tba,
        deadline_status: savedRow?.deadline_status,
      });
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error updating program:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update program',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!program) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Program</DialogTitle>
          <DialogDescription>
            Update the program details. Changes will be saved immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Program title"
            />
          </div>

          {/* Short Description */}
          <div className="space-y-2">
            <Label htmlFor="short_desc">Short Description *</Label>
            <Textarea
              id="short_desc"
              value={formData.short_desc}
              onChange={(e) => setFormData(prev => ({ ...prev, short_desc: e.target.value }))}
              placeholder="Brief summary (shown in cards)"
              rows={2}
            />
          </div>

          {/* Full Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Full Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description (optional)"
              rows={4}
            />
          </div>

          {/* Category and Industry */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {PROGRAM_CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry *</Label>
              <Select
                value={formData.industry}
                onValueChange={(value) => setFormData(prev => ({ ...prev, industry: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map(ind => (
                    <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location *</Label>
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              placeholder="e.g., Remote, New York, Global"
            />
          </div>

          {/* Application Link */}
          <div className="space-y-2">
            <Label htmlFor="link_to_apply">Application Link</Label>
            <Input
              id="link_to_apply"
              value={formData.link_to_apply}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://example.com/apply"
              className={urlError ? 'border-destructive' : ''}
            />
            {urlError && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {urlError}
              </p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deadline">Application Deadline</Label>
              <div className="flex items-center gap-2 mb-2">
                <Switch
                  id="deadline_tba"
                  checked={formData.deadline_tba}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, deadline_tba: checked, ...(checked ? { application_deadline: '' } : {}) }))}
                />
                <Label htmlFor="deadline_tba" className="text-sm font-normal">Deadline TBA</Label>
              </div>
              <Input
                id="application_deadline"
                type="date"
                value={formData.application_deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, application_deadline: e.target.value }))}
                disabled={formData.deadline_tba}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                placeholder="e.g., 2025-01-15"
              />
            </div>
          </div>

          {/* Logo and Cover URLs */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="logo_url">Logo URL</Label>
              <Input
                id="logo_url"
                value={formData.logo_url}
                onChange={(e) => setFormData(prev => ({ ...prev, logo_url: e.target.value }))}
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cover_url">Cover Image URL</Label>
              <Input
                id="cover_url"
                value={formData.cover_url}
                onChange={(e) => setFormData(prev => ({ ...prev, cover_url: e.target.value }))}
                placeholder="https://example.com/cover.png"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add a tag"
                className="flex-1"
              />
              <Button type="button" variant="outline" onClick={handleAddTag}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {formData.tags.map(tag => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          {/* Public Toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Public</Label>
              <p className="text-sm text-muted-foreground">
                Make this program visible to the public
              </p>
            </div>
            <Switch
              checked={formData.is_public}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_public: checked }))}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving || !!urlError || !formData.title.trim()}>
            {saving ? (
              <>
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
