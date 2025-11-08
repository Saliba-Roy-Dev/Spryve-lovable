import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Banner = Database['public']['Tables']['banners']['Row'];
type BannerInsert = Database['public']['Tables']['banners']['Insert'];

interface BannerFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
  onSave: (banner: BannerInsert) => void;
}

export function BannerFormDialog({ open, onOpenChange, banner, onSave }: BannerFormDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadTab, setUploadTab] = useState<'file' | 'url'>('file');
  const [nameError, setNameError] = useState(false);
  
  const [formData, setFormData] = useState<BannerInsert>({
    type: 'partner',
    name: '',
    logo_url: '',
    link: null,
    priority: 1,
    is_active: true,
  });

  useEffect(() => {
    if (banner) {
      setFormData({
        type: banner.type,
        name: banner.name || '',
        logo_url: banner.logo_url || '',
        link: banner.link,
        priority: banner.priority,
        is_active: banner.is_active,
      });
    } else {
      setFormData({
        type: 'partner',
        name: '',
        logo_url: '',
        link: null,
        priority: 1,
        is_active: true,
      });
    }
    setNameError(false);
  }, [banner, open]);

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleFileUpload = async (file: File) => {
    try {
      setLoading(true);
      const fileExt = file.name.split('.').pop();
      const slugName = slugify(formData.name || 'image');
      const fileName = `${formData.type}s/${slugName}.${fileExt}`;

      const { error: uploadError, data } = await supabase.storage
        .from('banners')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('banners')
        .getPublicUrl(fileName);

      setFormData(prev => ({ ...prev, logo_url: urlData.publicUrl }));
      
      toast({
        title: "Success",
        description: "Logo uploaded successfully",
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload logo",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUrlImport = async (url: string) => {
    try {
      setLoading(true);
      const slugName = slugify(formData.name || 'image');
      const path = `${formData.type}s/${slugName}.png`;

      const { data, error } = await supabase.functions.invoke('import-banner-image', {
        body: { url, path },
      });

      if (error) throw error;
      if (!data.ok) throw new Error(data.error);

      setFormData(prev => ({ ...prev, logo_url: data.publicUrl }));
      
      toast({
        title: "Success",
        description: "Image imported successfully",
      });
    } catch (error: any) {
      console.error('Import error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to import image",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name?.trim()) {
      setNameError(true);
      toast({
        title: "Validation Error",
        description: "Name is required",
        variant: "destructive",
      });
      return;
    }

    if (formData.is_active && !formData.logo_url) {
      toast({
        title: "Validation Error",
        description: "Cannot activate banner without a logo",
        variant: "destructive",
      });
      return;
    }

    onSave(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{banner ? 'Edit Banner' : 'Add New Banner'}</DialogTitle>
          <DialogDescription>
            {banner ? 'Update the banner details below' : 'Fill in the details to create a new banner'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select 
                value={formData.type} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
              >
                <SelectTrigger id="type">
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
              <Label htmlFor="priority">Priority</Label>
              <Input
                id="priority"
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name || ''}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, name: e.target.value }));
                if (nameError && e.target.value.trim()) {
                  setNameError(false);
                }
              }}
              placeholder="Enter banner name"
              className={nameError ? 'border-destructive' : ''}
            />
            {nameError && (
              <p className="text-sm text-destructive">Banner name is required.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="link">Link (optional)</Label>
            <Input
              id="link"
              type="url"
              value={formData.link || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value || null }))}
              placeholder="https://example.com"
            />
          </div>

          <div className="space-y-4">
            <Label>Logo</Label>
            <Tabs value={uploadTab} onValueChange={(v) => setUploadTab(v as 'file' | 'url')}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="file">Upload File</TabsTrigger>
                <TabsTrigger value="url">Paste URL</TabsTrigger>
              </TabsList>
              
              <TabsContent value="file" className="space-y-4">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                  disabled={loading}
                />
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://example.com/image.png"
                    id="import-url"
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('import-url') as HTMLInputElement;
                      if (input.value) handleUrlImport(input.value);
                    }}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {formData.logo_url && (
              <div className="border rounded-lg p-4">
                <img 
                  src={formData.logo_url} 
                  alt="Preview" 
                  className="h-24 w-auto mx-auto object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
            />
            <Label htmlFor="is_active">Active</Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !formData.name?.trim()}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : banner ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
