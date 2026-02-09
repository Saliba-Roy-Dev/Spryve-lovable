import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, AlertTriangle, RotateCcw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface TrashConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: 'soft' | 'permanent' | 'restore';
  /** If count >= threshold, require typing DELETE */
  count?: number;
  threshold?: number;
}

export function TrashConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading,
  title,
  description,
  confirmLabel = 'Confirm',
  variant = 'soft',
  count = 1,
  threshold = 5,
}: TrashConfirmDialogProps) {
  const [typed, setTyped] = useState('');
  const requiresTyping = count >= threshold;
  const isValid = !requiresTyping || typed === 'DELETE';

  const handleOpenChange = (v: boolean) => {
    if (!v) setTyped('');
    onOpenChange(v);
  };

  const icon = variant === 'restore'
    ? <RotateCcw className="h-5 w-5" />
    : <AlertTriangle className="h-5 w-5" />;

  const buttonVariant = variant === 'permanent' ? 'destructive' : variant === 'restore' ? 'default' : 'outline';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className={`flex items-center gap-2 ${variant === 'permanent' ? 'text-destructive' : ''}`}>
            {icon}
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {requiresTyping && (
          <div className="space-y-2 py-2">
            <Label>
              Type <strong>DELETE</strong> to confirm
            </Label>
            <Input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="DELETE"
              className="font-mono"
            />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant={buttonVariant}
            onClick={() => { onConfirm(); setTyped(''); }}
            disabled={!isValid || isLoading}
          >
            {isLoading ? 'Processing...' : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
