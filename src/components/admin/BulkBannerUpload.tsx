import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { optimizeImage, getOptimizedFileName, validateImageFile } from '@/lib/image-optimizer';
import type { Database } from '@/integrations/supabase/types';

type BannerInsert = Database['public']['Tables']['banners']['Insert'];

interface BulkBannerUploadProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete: () => void;
}

interface FileUploadItem {
  file: File;
  name: string;
  type: string;
  link: string;
  priority: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  lightLogo?: string;
  darkLogo?: string;
}

export function BulkBannerUpload({ open, onOpenChange, onComplete }: BulkBannerUploadProps) {
  const [uploadItems, setUploadItems] = useState<FileUploadItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [defaultType, setDefaultType] = useState<string>('partner');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newItems: FileUploadItem[] = Array.from(files).map((file, index) => ({
      file,
      name: file.name.replace(/\.[^/.]+$/, ''),
      type: defaultType,
      link: '',
      priority: 100 + index,
      status: 'pending'
    }));

    setUploadItems((prev) => [...prev, ...newItems]);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      // Skip header row
      const dataLines = lines.slice(1);
      
      const items: FileUploadItem[] = dataLines.map((line, index) => {
        const [name, type, link, priority, lightLogoUrl, darkLogoUrl] = line.split(',').map(s => s.trim());
        
        return {
          file: new File([], ''), // Placeholder, will be filled from URLs
          name: name || `Banner ${index + 1}`,
          type: type || 'partner',
          link: link || '',
          priority: parseInt(priority) || (100 + index),
          status: 'pending' as const,
          lightLogo: lightLogoUrl,
          darkLogo: darkLogoUrl
        };
      });

      setUploadItems(items);
      toast.success(`Loaded ${items.length} banners from CSV`);
    } catch (error) {
      console.error('CSV parse error:', error);
      toast.error('Failed to parse CSV file');
    }

    if (csvInputRef.current) {
      csvInputRef.current.value = '';
    }
  };

  const uploadOptimizedImage = async (file: File): Promise<string> => {
    try {
      await validateImageFile(file);
      
      // Optimize image before upload
      const optimizedBlob = await optimizeImage(file, {
        maxWidth: 400,
        maxHeight: 400,
        quality: 0.85,
        format: 'image/webp'
      });

      const optimizedFileName = getOptimizedFileName(file.name, 'image/webp');
      const filePath = `${Date.now()}-${Math.random().toString(36).substring(7)}-${optimizedFileName}`;

      const { error: uploadError } = await supabase.storage
        .from('banners')
        .upload(filePath, optimizedBlob, {
          cacheControl: '31536000',
          upsert: false,
          contentType: 'image/webp'
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('banners')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  };

  const handleBulkUpload = async () => {
    if (uploadItems.length === 0) {
      toast.error('No items to upload');
      return;
    }

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < uploadItems.length; i++) {
      const item = uploadItems[i];
      
      setUploadItems(prev => prev.map((it, idx) => 
        idx === i ? { ...it, status: 'uploading' } : it
      ));

      try {
        let lightLogoUrl = item.lightLogo || '';
        let darkLogoUrl = item.darkLogo || '';

        // Upload file if it exists
        if (item.file.size > 0) {
          lightLogoUrl = await uploadOptimizedImage(item.file);
        }

        // Create banner in database
        const bannerData: BannerInsert = {
          name: item.name,
          type: item.type,
          link: item.link || null,
          priority: item.priority,
          is_active: true,
          logo_url: lightLogoUrl,
          logo_url_light: lightLogoUrl || null,
          logo_url_dark: darkLogoUrl || null
        };

        const { error } = await supabase
          .from('banners')
          .insert(bannerData);

        if (error) throw error;

        setUploadItems(prev => prev.map((it, idx) => 
          idx === i ? { ...it, status: 'success' } : it
        ));
        successCount++;
      } catch (error) {
        console.error(`Upload error for ${item.name}:`, error);
        setUploadItems(prev => prev.map((it, idx) => 
          idx === i ? { 
            ...it, 
            status: 'error', 
            error: error instanceof Error ? error.message : 'Upload failed' 
          } : it
        ));
        errorCount++;
      }
    }

    setUploading(false);
    toast.success(`Uploaded ${successCount} banners${errorCount > 0 ? `, ${errorCount} failed` : ''}`);
    
    if (successCount > 0) {
      onComplete();
    }
  };

  const removeItem = (index: number) => {
    setUploadItems(prev => prev.filter((_, i) => i !== index));
  };

  const downloadCsvTemplate = () => {
    const csv = 'name,type,link,priority,light_logo_url,dark_logo_url\nPartner Name,partner,https://example.com,100,https://example.com/light.png,https://example.com/dark.png';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'banner-upload-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Upload Banners</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="files" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="files">Upload Files</TabsTrigger>
            <TabsTrigger value="csv">Import CSV</TabsTrigger>
          </TabsList>

          <TabsContent value="files" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="default-type">Default Type for All</Label>
              <Select value={defaultType} onValueChange={setDefaultType}>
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

            <div
              className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-1">
                Click to select or drag and drop multiple images
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, WEBP (max 10MB each, auto-optimized)
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelect(e.target.files)}
            />
          </TabsContent>

          <TabsContent value="csv" className="space-y-4 mt-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Upload CSV File</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={downloadCsvTemplate}
                >
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Download Template
                </Button>
              </div>

              <div
                className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => csvInputRef.current?.click()}
              >
                <FileSpreadsheet className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-1">
                  Click to upload CSV file
                </p>
                <p className="text-xs text-muted-foreground">
                  Use the template format for best results
                </p>
              </div>

              <input
                ref={csvInputRef}
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleCsvUpload}
              />
            </div>
          </TabsContent>
        </Tabs>

        {uploadItems.length > 0 && (
          <div className="space-y-3 mt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium">Upload Queue ({uploadItems.length})</h3>
              {!uploading && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setUploadItems([])}
                >
                  Clear All
                </Button>
              )}
            </div>

            <div className="max-h-64 overflow-y-auto space-y-2 border rounded-lg p-3">
              {uploadItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-muted/30 rounded"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {item.status === 'success' && (
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    )}
                    {item.status === 'error' && (
                      <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    )}
                    {item.status === 'uploading' && (
                      <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
                    )}
                    {item.status === 'pending' && (
                      <div className="h-5 w-5 border-2 border-muted-foreground rounded-full flex-shrink-0" />
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.type} • Priority {item.priority}
                      </p>
                      {item.error && (
                        <p className="text-xs text-red-500 mt-1">{item.error}</p>
                      )}
                    </div>
                  </div>

                  {!uploading && item.status === 'pending' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeItem(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleBulkUpload}
            disabled={uploadItems.length === 0 || uploading}
          >
            {uploading ? 'Uploading...' : `Upload ${uploadItems.length} Banner${uploadItems.length !== 1 ? 's' : ''}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
