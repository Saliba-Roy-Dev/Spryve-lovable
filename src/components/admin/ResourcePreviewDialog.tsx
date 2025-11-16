import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Lock, Unlock } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  short_desc: string;
  kind: string;
  logo_url?: string;
  external_url: string;
  is_public?: boolean;
  tier?: 'paid' | 'free_paid';
  tags?: string[];
}

interface ResourcePreviewDialogProps {
  resource: Resource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResourcePreviewDialog({ resource, open, onOpenChange }: ResourcePreviewDialogProps) {
  if (!resource) return null;

  const visibleToFreeUsers = resource.tier === 'free_paid';
  const visibleToPaidUsers = true; // Paid users see everything

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Preview: {resource.title}</DialogTitle>
          <DialogDescription>
            See how this resource appears to different user types
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Free User View */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Unlock className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-semibold">Free User View</h3>
            </div>

            {visibleToFreeUsers ? (
              <div className="border rounded-lg p-4 space-y-3 bg-card">
                {resource.logo_url && (
                  <img
                    src={resource.logo_url}
                    alt={resource.title}
                    className="w-full h-32 object-cover rounded"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-lg">{resource.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {resource.short_desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">{resource.kind}</Badge>
                  {resource.tags?.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <a
                  href={resource.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline inline-block"
                >
                  Visit Resource →
                </a>
              </div>
            ) : (
              <div className="border rounded-lg p-8 text-center bg-muted/20">
                <Lock className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  This resource is not visible to free users
                </p>
                <Badge variant="secondary" className="mt-2">
                  Paid Only
                </Badge>
              </div>
            )}
          </div>

          {/* Paid User View */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Lock className="h-4 w-4 text-primary" />
              <h3 className="font-semibold">Paid User View</h3>
            </div>

            {visibleToPaidUsers && (
              <div className="border rounded-lg p-4 space-y-3 bg-card border-primary/20">
                {resource.logo_url && (
                  <img
                    src={resource.logo_url}
                    alt={resource.title}
                    className="w-full h-32 object-cover rounded"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-lg">{resource.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {resource.short_desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">{resource.kind}</Badge>
                  {resource.tags?.slice(0, 3).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <a
                  href={resource.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline inline-block"
                >
                  Visit Resource →
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
          <p className="font-medium mb-1">Current Settings:</p>
          <div className="space-y-1 text-muted-foreground">
            <p>• Visibility: {resource.is_public ? 'Public' : 'Private'}</p>
            <p>• Tier: {resource.tier === 'free_paid' ? 'Free/Paid (visible to all)' : 'Paid Only'}</p>
            <p>• Type: {resource.kind}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
