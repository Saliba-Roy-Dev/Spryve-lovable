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

interface Program {
  id: string;
  title: string;
  short_desc: string;
  category: string;
  industry: string;
  location: string;
  logo_url?: string;
  is_public?: boolean;
  tier?: 'paid' | 'free_paid';
  tags?: string[];
}

interface ProgramPreviewDialogProps {
  program: Program | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProgramPreviewDialog({ program, open, onOpenChange }: ProgramPreviewDialogProps) {
  if (!program) return null;

  const visibleToFreeUsers = program.tier === 'free_paid';
  const visibleToPaidUsers = true;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Preview: {program.title}</DialogTitle>
          <DialogDescription>
            See how this program appears to different user types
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
                {program.logo_url && (
                  <img
                    src={program.logo_url}
                    alt={program.title}
                    className="w-full h-32 object-cover rounded"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-lg">{program.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {program.short_desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">{program.category}</Badge>
                  <Badge variant="secondary">{program.location}</Badge>
                  {program.tags?.slice(0, 2).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <div className="border rounded-lg p-8 text-center bg-muted/20">
                <Lock className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  This program is not visible to free users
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
                {program.logo_url && (
                  <img
                    src={program.logo_url}
                    alt={program.title}
                    className="w-full h-32 object-cover rounded"
                  />
                )}
                <div>
                  <h4 className="font-semibold text-lg">{program.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {program.short_desc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline">{program.category}</Badge>
                  <Badge variant="secondary">{program.location}</Badge>
                  {program.tags?.slice(0, 2).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 p-3 bg-muted rounded-lg text-sm">
          <p className="font-medium mb-1">Current Settings:</p>
          <div className="space-y-1 text-muted-foreground">
            <p>• Visibility: {program.is_public ? 'Public' : 'Private'}</p>
            <p>• Tier: {program.tier === 'free_paid' ? 'Free/Paid (visible to all)' : 'Paid Only'}</p>
            <p>• Category: {program.category}</p>
            <p>• Location: {program.location}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
