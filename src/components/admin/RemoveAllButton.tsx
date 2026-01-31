import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';

type EntityType = 'programs' | 'resources';

interface RemoveAllButtonProps {
  entityType: EntityType;
  onRemoveComplete: () => void;
}

const CONFIRM_PHRASES: Record<EntityType, string> = {
  programs: 'DELETE ALL PROGRAMS',
  resources: 'DELETE ALL RESOURCES',
};

export function RemoveAllButton({ entityType, onRemoveComplete }: RemoveAllButtonProps) {
  const [open, setOpen] = useState(false);
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [understand, setUnderstand] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const entityLabel = entityType === 'programs' ? 'Programs' : 'Resources';
  const expectedPhrase = CONFIRM_PHRASES[entityType];
  const isValid = confirmPhrase === expectedPhrase && understand;

  const handleDelete = async () => {
    if (!isValid) return;

    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const functionName = entityType === 'programs' 
        ? 'admin-delete-all-programs' 
        : 'admin-delete-all-resources';

      const response = await supabase.functions.invoke(functionName, {
        body: { confirmPhrase },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const result = response.data;
      
      toast({
        title: 'Deletion Complete',
        description: `Successfully deleted ${result.deleted_count} ${entityLabel.toLowerCase()}.`,
      });

      setOpen(false);
      setConfirmPhrase('');
      setUnderstand(false);
      onRemoveComplete();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: 'Deletion Failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setConfirmPhrase('');
      setUnderstand(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" className="flex items-center gap-2">
          <Trash2 className="h-4 w-4" />
          Remove All {entityLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Remove All {entityLabel}
          </DialogTitle>
          <DialogDescription>
            This action will permanently delete ALL {entityLabel.toLowerCase()} from the database.
            This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Danger Zone</AlertTitle>
          <AlertDescription>
            You are about to delete every single {entityType === 'programs' ? 'program' : 'resource'} from your database.
            All associated data (favorites, visibility settings) will also be removed.
          </AlertDescription>
        </Alert>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="confirm-phrase">
              Type <strong>{expectedPhrase}</strong> to confirm
            </Label>
            <Input
              id="confirm-phrase"
              value={confirmPhrase}
              onChange={(e) => setConfirmPhrase(e.target.value)}
              placeholder={expectedPhrase}
              className="font-mono"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="understand"
              checked={understand}
              onCheckedChange={(checked) => setUnderstand(checked as boolean)}
            />
            <Label htmlFor="understand" className="text-sm">
              I understand this action cannot be undone
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            variant="destructive" 
            onClick={handleDelete}
            disabled={!isValid || isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Confirm Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
