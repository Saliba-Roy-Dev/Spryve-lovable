import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { RotateCcw, Info } from 'lucide-react';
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

interface RestoreAllButtonProps {
  entityType: EntityType;
  onRestoreComplete: () => void;
}

const CONFIRM_PHRASES: Record<EntityType, string> = {
  programs: 'RESTORE ALL PROGRAMS',
  resources: 'RESTORE ALL RESOURCES',
};

export function RestoreAllButton({ entityType, onRestoreComplete }: RestoreAllButtonProps) {
  const [open, setOpen] = useState(false);
  const [confirmPhrase, setConfirmPhrase] = useState('');
  const [understand, setUnderstand] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const { toast } = useToast();

  const entityLabel = entityType === 'programs' ? 'Programs' : 'Resources';
  const expectedPhrase = CONFIRM_PHRASES[entityType];
  const isValid = confirmPhrase === expectedPhrase && understand;

  const handleRestore = async () => {
    if (!isValid) return;

    setIsRestoring(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const functionName = entityType === 'programs' 
        ? 'admin-restore-all-programs' 
        : 'admin-restore-all-resources';

      const response = await supabase.functions.invoke(functionName, {
        body: { confirmPhrase },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const result = response.data;
      
      toast({
        title: 'Restore Complete',
        description: `Successfully restored ${result.restored_count} ${entityLabel.toLowerCase()}.`,
      });

      setOpen(false);
      setConfirmPhrase('');
      setUnderstand(false);
      onRestoreComplete();
    } catch (error) {
      console.error('Restore error:', error);
      toast({
        title: 'Restore Failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsRestoring(false);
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
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4" />
          Restore All Archived {entityLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            Restore All Archived {entityLabel}
          </DialogTitle>
          <DialogDescription>
            This will restore all archived {entityLabel.toLowerCase()} and make them visible again.
          </DialogDescription>
        </DialogHeader>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertTitle>What happens next</AlertTitle>
          <AlertDescription>
            All archived {entityLabel.toLowerCase()} will be restored and become visible to users again.
            This action can be reversed by archiving items again.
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
              I understand this will republish archived items
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleRestore}
            disabled={!isValid || isRestoring}
          >
            {isRestoring ? 'Restoring...' : 'Confirm Restore'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
