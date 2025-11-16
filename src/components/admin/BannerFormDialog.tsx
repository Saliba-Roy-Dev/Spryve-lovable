import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/ui/image-upload';
import type { Database } from '@/integrations/supabase/types';

type Banner = Database['public']['Tables']['banners']['Row'];
type BannerInsert = Database['public']['Tables']['banners']['Insert'];
type BannerUpdate = Database['public']['Tables']['banners']['Update'];

interface BannerFormDialogProps {
  banner?: Banner | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (banner: BannerInsert | BannerUpdate) => void;
}

export function BannerFormDialog({ banner, open, onOpenChange, onSave }: BannerFormDialogProps) {
  const [formData, setFormData] = useState<BannerInsert>({
    type: 'partner',
    name: '',
    logo_url: '',
    logo_url_light: null,
    logo_url_dark: null,
    link: null,
    priority: 1,
    is_active: true,
  });

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S or Cmd+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSubmit(e as any);
      }
      // Escape to close (handled by dialog by default, but we'll be explicit)
      if (e.key === 'Escape') {
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, formData, onOpenChange]);

  useEffect(() => {
    if (banner) {
      setFormData({
        type: banner.type,
        name: banner.name || '',
        logo_url: banner.logo_url || '',
        logo_url_light: banner.logo_url_light || null,
        logo_url_dark: banner.logo_url_dark || null,
        link: banner.link,
        priority: banner.priority,
        is_active: banner.is_active,
      });
    } else {
      setFormData({
        type: 'partner',
        name: '',
        logo_url: '',
        logo_url_light: null,
        logo_url_dark: null,
        link: null,
        priority: 1,
        is_active: true,
      });
    }
  }, [banner, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure at least one logo is provided
    if (!formData.logo_url_light && !formData.logo_url_dark && !formData.logo_url) {
      return;
    }

    // For backward compatibility, set logo_url to logo_url_light if not set
    const dataToSave = {
      ...formData,
      logo_url: formData.logo_url_light || formData.logo_url_dark || formData.logo_url,
    };

    onSave(dataToSave);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{banner ? 'Edit Banner' : 'Create Banner'}</span>
            <span className="text-xs font-normal text-muted-foreground">
              Ctrl+S to save • Esc to close
            </span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <div className="space-y-6 overflow-y-auto pr-2 -mr-2" style={{ maxHeight: 'calc(90vh - 180px)' }}>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="partner">Partner</SelectItem>
                  <SelectItem value="program">Program</SelectItem>
                  <SelectItem value="category">Category</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Banner name"
              />
            </div>

            <ImageUpload
              id="logo_url_light"
              label="Light Logo"
              description="(used on dark backgrounds)"
              value={formData.logo_url_light || (banner && !banner.logo_url_light && !banner.logo_url_dark ? banner.logo_url : undefined)}
              onChange={(url) => setFormData({ ...formData, logo_url_light: url })}
              bucket="banners"
            />

            <ImageUpload
              id="logo_url_dark"
              label="Dark Logo"
              description="(used on light backgrounds)"
              value={formData.logo_url_dark || undefined}
              onChange={(url) => setFormData({ ...formData, logo_url_dark: url })}
              bucket="banners"
            />

            <div className="space-y-2">
              <Label htmlFor="link">Link (optional)</Label>
              <Input
                id="link"
                value={formData.link || ''}
                onChange={(e) => setFormData({ ...formData, link: e.target.value || null })}
                placeholder="https://example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                min="0"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Active</Label>
            </div>
          </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t mt-4 flex-shrink-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel <span className="ml-2 text-xs text-muted-foreground">Esc</span>
            </Button>
            <Button type="submit">
              {banner ? 'Update' : 'Create'} <span className="ml-2 text-xs opacity-70">Ctrl+S</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
