import { useState, useRef } from 'react';
import { Upload, X, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { optimizeImage, getOptimizedFileName, validateImageFile } from '@/lib/image-optimizer';

interface ImageUploadProps {
  id: string;
  label: string;
  description?: string;
  value?: string;
  onChange: (url: string | null) => void;
  bucket?: string;
}

export function ImageUpload({
  id,
  label,
  description,
  value,
  onChange,
  bucket = 'banners'
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      // Validate file
      await validateImageFile(file);

      // Optimize image before upload
      const optimizedBlob = await optimizeImage(file, {
        maxWidth: 400,
        maxHeight: 400,
        quality: 0.85,
        format: 'image/webp'
      });

      // Generate unique filename with optimized extension
      const optimizedFileName = getOptimizedFileName(file.name, 'image/webp');
      const filePath = `${Date.now()}-${Math.random().toString(36).substring(7)}-${optimizedFileName}`;

      // Upload optimized image to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, optimizedBlob, {
          cacheControl: '31536000', // 1 year cache
          upsert: false,
          contentType: 'image/webp'
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      onChange(data.publicUrl);
      toast.success('Image uploaded and optimized successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemove = () => {
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = () => {
    if (urlValue.trim()) {
      onChange(urlValue.trim());
      setUrlValue('');
      setShowUrlInput(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {description && (
          <span className="text-sm text-muted-foreground font-normal ml-2">
            {description}
          </span>
        )}
      </Label>

      {value ? (
        <div className="relative border border-border rounded-lg p-4 bg-muted/30">
          <img
            src={value}
            alt={label}
            className="h-24 w-auto object-contain mx-auto"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="flex gap-2 mt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              Change
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemove}
            >
              <X className="h-4 w-4 mr-1" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div
            className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-1">
              {uploading ? 'Uploading & optimizing...' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-xs text-muted-foreground">
              PNG, JPG, WEBP (max 10MB, auto-optimized to WebP)
            </p>
          </div>

          {!showUrlInput ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowUrlInput(true)}
              className="w-full"
            >
              <LinkIcon className="h-4 w-4 mr-2" />
              Paste URL instead
            </Button>
          ) : (
            <div className="flex gap-2">
              <Input
                placeholder="https://example.com/image.png"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleUrlSubmit();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUrlSubmit}
              >
                Add
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowUrlInput(false);
                  setUrlValue('');
                }}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        disabled={uploading}
      />
    </div>
  );
}
