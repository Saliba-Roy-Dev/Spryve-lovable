import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Upload, Sun, Moon } from "lucide-react";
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
  const [uploadTabLight, setUploadTabLight] = useState<'file' | 'url'>('file');
  const [uploadTabDark, setUploadTabDark] = useState<'file' | 'url'>('file');
  const [previewTheme, setPreviewTheme] = useState<'light' | 'dark'>('light');
  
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

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleFileUpload = async (file: File, theme: 'light' | 'dark') => {
    try {
      setLoading(true);
      const fileExt = file.name.split('.').pop();
      const timestamp = Date.now();
      const slugName = formData.name ? slugify(formData.name) : `banner-${timestamp}`;
      const fileName = `${formData.type}s/${theme}/${slugName}-${theme}-${timestamp}.${fileExt}`;

      const { error: uploadError, data } = await supabase.storage
        .from('banners')
        .upload(fileName, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('banners')
        .getPublicUrl(fileName);

      if (theme === 'light') {
        setFormData(prev => ({ ...prev, logo_url_light: urlData.publicUrl }));
      } else {
        setFormData(prev => ({ ...prev, logo_url_dark: urlData.publicUrl }));
      }
      
      toast({
        title: "Success",
        description: `${theme === 'light' ? 'Light' : 'Dark'} logo uploaded successfully`,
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

  const handleUrlImport = async (url: string, theme: 'light' | 'dark') => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const slugName = formData.name ? slugify(formData.name) : `banner-${timestamp}`;
      const path = `${formData.type}s/${theme}/${slugName}-${theme}-${timestamp}.png`;

      const { data, error } = await supabase.functions.invoke('import-banner-image', {
        body: { url, path },
      });

      if (error) throw error;
      if (!data.ok) throw new Error(data.error);

      if (theme === 'light') {
        setFormData(prev => ({ ...prev, logo_url_light: data.publicUrl }));
      } else {
        setFormData(prev => ({ ...prev, logo_url_dark: data.publicUrl }));
      }
      
      toast({
        title: "Success",
        description: `${theme === 'light' ? 'Light' : 'Dark'} image imported successfully`,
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

    // Validate at least one logo
    const hasLogo = formData.logo_url || formData.logo_url_light || formData.logo_url_dark;
    if (formData.is_active && !hasLogo) {
      toast({
        title: "Validation Error",
        description: "Cannot activate banner without at least one logo",
        variant: "destructive",
      });
      return;
    }

    // Auto-fill missing logo with the other if only one is provided
    let finalData = { ...formData };
    if (formData.logo_url_light && !formData.logo_url_dark) {
      finalData.logo_url_dark = formData.logo_url_light;
    } else if (formData.logo_url_dark && !formData.logo_url_light) {
      finalData.logo_url_light = formData.logo_url_dark;
    }

    // Keep legacy logo_url in sync for backward compatibility
    if (!finalData.logo_url && (finalData.logo_url_light || finalData.logo_url_dark)) {
      finalData.logo_url = finalData.logo_url_light || finalData.logo_url_dark || '';
    }

    onSave(finalData);
  };

  const getPreviewLogo = () => {
    if (previewTheme === 'light') {
      return formData.logo_url_light || formData.logo_url || formData.logo_url_dark;
    } else {
      return formData.logo_url_dark || formData.logo_url || formData.logo_url_light;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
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
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={formData.name || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter banner name"
            />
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

          {/* Light Logo Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4" />
              <Label>Logo (Light Theme)</Label>
            </div>
            <Tabs value={uploadTabLight} onValueChange={(v) => setUploadTabLight(v as 'file' | 'url')}>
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
                    if (file) handleFileUpload(file, 'light');
                  }}
                  disabled={loading}
                />
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://example.com/light-logo.png"
                    id="import-url-light"
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('import-url-light') as HTMLInputElement;
                      if (input.value) handleUrlImport(input.value, 'light');
                    }}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {formData.logo_url_light && (
              <div className="text-xs text-muted-foreground truncate">
                {formData.logo_url_light}
              </div>
            )}
          </div>

          {/* Dark Logo Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4" />
              <Label>Logo (Dark Theme)</Label>
            </div>
            <Tabs value={uploadTabDark} onValueChange={(v) => setUploadTabDark(v as 'file' | 'url')}>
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
                    if (file) handleFileUpload(file, 'dark');
                  }}
                  disabled={loading}
                />
              </TabsContent>
              
              <TabsContent value="url" className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://example.com/dark-logo.png"
                    id="import-url-dark"
                    disabled={loading}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('import-url-dark') as HTMLInputElement;
                      if (input.value) handleUrlImport(input.value, 'dark');
                    }}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {formData.logo_url_dark && (
              <div className="text-xs text-muted-foreground truncate">
                {formData.logo_url_dark}
              </div>
            )}
          </div>

          {/* Preview Section */}
          {getPreviewLogo() && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Preview</Label>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant={previewTheme === 'light' ? 'default' : 'outline'}
                    onClick={() => setPreviewTheme('light')}
                  >
                    <Sun className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={previewTheme === 'dark' ? 'default' : 'outline'}
                    onClick={() => setPreviewTheme('dark')}
                  >
                    <Moon className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className={`border rounded-lg p-6 ${previewTheme === 'dark' ? 'bg-slate-900' : 'bg-white'}`}>
                <img 
                  src={getPreviewLogo() || ''} 
                  alt="Preview" 
                  className="h-24 w-auto mx-auto object-contain"
                />
              </div>
            </div>
          )}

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
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : banner ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
