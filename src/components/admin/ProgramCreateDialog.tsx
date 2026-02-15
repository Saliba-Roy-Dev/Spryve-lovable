import React, { useState } from 'react';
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
import { Loader2, X, AlertCircle, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { logAdminAction } from '@/lib/admin-audit';
import { validateUrl } from '@/lib/url-validation';

interface ProgramCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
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
  'SaaS',
  'AI/ML',
  'Fintech',
  'Cleantech',
  'Biotech',
  'Consumer',
  'Enterprise',
  'Other',
];

const TIER_OPTIONS = [
  { value: 'free_paid', label: 'Free + Paid (visible to all)' },
  { value: 'paid', label: 'Paid Only' },
];

export function ProgramCreateDialog({ open, onOpenChange, onCreated }: ProgramCreateDialogProps) {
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
    location: '',
    apply_url: '',
    logo_url: '',
    deadline: '',
    deadline_tba: false,
    start_date: '',
    is_public: true,
    tags: [] as string[],
    tier: 'free_paid' as 'paid' | 'free_paid',
  });

  const resetForm = () => {
    setFormData({
      title: '',
      short_desc: '',
      description: '',
      category: '',
      industry: '',
      location: '',
      apply_url: '',
      logo_url: '',
      deadline: '',
      deadline_tba: false,
      start_date: '',
      is_public: true,
      tags: [],
      tier: 'free_paid',
    });
    setUrlError(null);
    setNewTag('');
  };

  const handleUrlChange = (url: string) => {
    setFormData(prev => ({ ...prev, apply_url: url }));

    if (url.trim()) {
      const result = validateUrl(url);
      setUrlError(result.isValid ? null : result.error || null);
    } else {
      setUrlError('Application URL is required');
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

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 50);
  };

  const handleSave = async () => {
    // Validate required fields
    if (!formData.title.trim()) {
      toast({ title: 'Validation Error', description: 'Title is required', variant: 'destructive' });
      return;
    }
    if (!formData.short_desc.trim()) {
      toast({ title: 'Validation Error', description: 'Short description is required', variant: 'destructive' });
      return;
    }
    if (!formData.category) {
      toast({ title: 'Validation Error', description: 'Category is required', variant: 'destructive' });
      return;
    }
    if (!formData.industry) {
      toast({ title: 'Validation Error', description: 'Industry is required', variant: 'destructive' });
      return;
    }
    if (!formData.location.trim()) {
      toast({ title: 'Validation Error', description: 'Location is required', variant: 'destructive' });
      return;
    }

    // Validate URL
    const urlResult = validateUrl(formData.apply_url);
    if (!urlResult.isValid) {
      setUrlError(urlResult.error || 'Invalid URL');
      return;
    }

    setSaving(true);
    try {
      const slug = generateSlug(formData.title);
      const insertData = {
        title: formData.title.trim(),
        short_desc: formData.short_desc.trim(),
        description: formData.description.trim() || formData.short_desc.trim(),
        category: formData.category,
        industry: formData.industry,
        location: formData.location.trim(),
        'Link to apply': urlResult.normalizedUrl!,
        logo_url: formData.logo_url.trim() || null,
        deadline: formData.deadline_tba ? null : (formData.deadline || null),
        deadline_tba: formData.deadline_tba,
        start_date: formData.start_date || null,
        is_public: formData.is_public,
        tags: formData.tags,
        slug,
      };

      const { data, error } = await supabase
        .from('programs')
        .insert(insertData)
        .select('id')
        .single();

      if (error) throw error;

      // Set the tier via RPC
      if (formData.tier !== 'free_paid') {
        await supabase.rpc('set_program_tier', {
          p_program_id: data.id,
          p_tier: formData.tier,
        });
      }

      // Log the action
      await logAdminAction('create_program', 'program', data.id, insertData, null);

      toast({
        title: 'Success',
        description: 'Program created successfully',
      });

      resetForm();
      onOpenChange(false);
      onCreated();
    } catch (error: any) {
      console.error('[ProgramCreate] Error creating program:', error);
      toast({
        title: 'Failed to create program',
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const isFormValid =
    formData.title.trim() &&
    formData.short_desc.trim() &&
    formData.category &&
    formData.industry &&
    formData.location.trim() &&
    !urlError &&
    formData.apply_url.trim();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) resetForm();
      onOpenChange(isOpen);
    }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Program
          </DialogTitle>
          <DialogDescription>
            Create a new program. It will appear in the admin list immediately.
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              placeholder="e.g., Remote, USA, Europe, Global"
            />
          </div>

          {/* Application URL */}
          <div className="space-y-2">
            <Label htmlFor="apply_url">Application URL *</Label>
            <Input
              id="apply_url"
              value={formData.apply_url}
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

          {/* Logo URL */}
          <div className="space-y-2">
            <Label htmlFor="logo_url">Logo URL</Label>
            <Input
              id="logo_url"
              value={formData.logo_url}
              onChange={(e) => setFormData(prev => ({ ...prev, logo_url: e.target.value }))}
              placeholder="https://example.com/logo.png"
            />
          </div>

          {/* Deadline and Start Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deadline">Application Deadline</Label>
              <div className="flex items-center gap-2 mb-2">
                <Switch
                  id="deadline_tba_create"
                  checked={formData.deadline_tba}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, deadline_tba: checked, ...(checked ? { deadline: '' } : {}) }))}
                />
                <Label htmlFor="deadline_tba_create" className="text-sm font-normal">Deadline TBA</Label>
              </div>
              <Input
                id="deadline"
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                placeholder="e.g., March 31, 2026"
                disabled={formData.deadline_tba}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="start_date">Program Start Date</Label>
              <Input
                id="start_date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                placeholder="e.g., June 1, 2026"
              />
            </div>
          </div>

          {/* Tier */}
          <div className="space-y-2">
            <Label htmlFor="tier">Visibility Tier *</Label>
            <Select
              value={formData.tier}
              onValueChange={(value) => setFormData(prev => ({ ...prev, tier: value as 'paid' | 'free_paid' }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select tier" />
              </SelectTrigger>
              <SelectContent>
                {TIER_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
          <Button onClick={handleSave} disabled={saving || !isFormValid}>
            {saving ? (
              <>
                <Loader2 className="me-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus className="me-2 h-4 w-4" />
                Create Program
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
