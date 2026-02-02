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

interface ResourceCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}

const RESOURCE_TYPES = [
  'Accelerator',
  'Incubator',
  'VC Fund',
  'Angel Network',
  'Government Grant',
  'Startup Competition',
  'Online Course',
  'Tool',
  'Community',
  'Podcast',
  'Newsletter',
  'Blog',
  'Other',
];

const TIER_OPTIONS = [
  { value: 'free_paid', label: 'Free + Paid (visible to all)' },
  { value: 'paid', label: 'Paid Only' },
];

export function ResourceCreateDialog({ open, onOpenChange, onCreated }: ResourceCreateDialogProps) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [newTag, setNewTag] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    short_desc: '',
    description: '',
    kind: '',
    external_url: '',
    logo_url: '',
    is_public: true,
    tags: [] as string[],
    tier: 'free_paid' as 'paid' | 'free_paid',
  });

  const resetForm = () => {
    setFormData({
      title: '',
      short_desc: '',
      description: '',
      kind: '',
      external_url: '',
      logo_url: '',
      is_public: true,
      tags: [],
      tier: 'free_paid',
    });
    setUrlError(null);
    setNewTag('');
  };

  const handleUrlChange = (url: string) => {
    setFormData(prev => ({ ...prev, external_url: url }));

    if (url.trim()) {
      const result = validateUrl(url);
      setUrlError(result.isValid ? null : result.error || null);
    } else {
      setUrlError('URL is required');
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
    if (!formData.kind) {
      toast({ title: 'Validation Error', description: 'Type is required', variant: 'destructive' });
      return;
    }

    // Validate URL
    const urlResult = validateUrl(formData.external_url);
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
        description: formData.description.trim() || null,
        kind: formData.kind,
        external_url: urlResult.normalizedUrl!,
        logo_url: formData.logo_url.trim() || null,
        is_public: formData.is_public,
        tags: formData.tags,
        slug,
      };

      const { data, error } = await supabase
        .from('resources')
        .insert(insertData)
        .select('id')
        .single();

      if (error) throw error;

      // Set the tier via RPC
      if (formData.tier !== 'free_paid') {
        await supabase.rpc('set_resource_tier', {
          p_resource_id: data.id,
          p_tier: formData.tier,
        });
      }

      // Log the action
      await logAdminAction('create_resource', 'resource', data.id, insertData, null);

      toast({
        title: 'Success',
        description: 'Resource created successfully',
      });

      resetForm();
      onOpenChange(false);
      onCreated();
    } catch (error: any) {
      console.error('[ResourceCreate] Error creating resource:', error);
      toast({
        title: 'Failed to create resource',
        description: error.message || 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const isFormValid = formData.title.trim() && formData.short_desc.trim() && formData.kind && !urlError && formData.external_url.trim();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) resetForm();
      onOpenChange(isOpen);
    }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add New Resource
          </DialogTitle>
          <DialogDescription>
            Create a new resource. It will appear in the admin list immediately.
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
              placeholder="Resource title"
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

          {/* Type */}
          <div className="space-y-2">
            <Label htmlFor="kind">Type *</Label>
            <Select
              value={formData.kind}
              onValueChange={(value) => setFormData(prev => ({ ...prev, kind: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {RESOURCE_TYPES.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* External URL */}
          <div className="space-y-2">
            <Label htmlFor="external_url">External URL *</Label>
            <Input
              id="external_url"
              value={formData.external_url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://example.com"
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
                Make this resource visible to the public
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
                Create Resource
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
