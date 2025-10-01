import { useState } from 'react';
import { Sponsor, deleteSponsor, updateSponsor, updateSponsorsPriority } from '@/lib/sponsors';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pencil, Trash2, GripVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type SponsorTableProps = {
  sponsors: Sponsor[];
  onEdit: (sponsor: Sponsor) => void;
  onRefresh: () => void;
};

export default function SponsorTable({ sponsors, onEdit, onRefresh }: SponsorTableProps) {
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [localSponsors, setLocalSponsors] = useState(sponsors);

  const handleToggleActive = async (sponsor: Sponsor) => {
    const newActive = !sponsor.is_active;
    
    // Optimistic update
    setLocalSponsors(prev =>
      prev.map(s => s.id === sponsor.id ? { ...s, is_active: newActive } : s)
    );

    try {
      await updateSponsor(sponsor.id, { is_active: newActive });
      toast({
        title: 'Success',
        description: `Sponsor ${newActive ? 'activated' : 'deactivated'}`,
      });
      onRefresh();
    } catch (error) {
      // Revert on error
      setLocalSponsors(sponsors);
      toast({
        title: 'Error',
        description: 'Failed to update sponsor status',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await deleteSponsor(deleteId);
      toast({
        title: 'Success',
        description: 'Sponsor deleted',
      });
      onRefresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete sponsor',
        variant: 'destructive',
      });
    } finally {
      setDeleteId(null);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newSponsors = [...localSponsors];
    const dragged = newSponsors[draggedIndex];
    newSponsors.splice(draggedIndex, 1);
    newSponsors.splice(index, 0, dragged);
    
    setDraggedIndex(index);
    setLocalSponsors(newSponsors);
  };

  const handleDragEnd = async () => {
    if (draggedIndex === null) return;

    // Update priorities based on new order
    const updates = localSponsors.map((sponsor, idx) => ({
      id: sponsor.id,
      priority: (idx + 1) * 10,
    }));

    try {
      await updateSponsorsPriority(updates);
      toast({
        title: 'Success',
        description: 'Sponsor order updated',
      });
      onRefresh();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update order',
        variant: 'destructive',
      });
      setLocalSponsors(sponsors);
    } finally {
      setDraggedIndex(null);
    }
  };

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Kind</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {localSponsors.map((sponsor, index) => (
              <TableRow
                key={sponsor.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className="cursor-move hover:bg-muted/50"
              >
                <TableCell>
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                </TableCell>
                <TableCell className="font-medium">{sponsor.name}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2 py-1 rounded-md bg-muted text-xs">
                    {sponsor.kind}
                  </span>
                </TableCell>
                <TableCell className="max-w-xs truncate">
                  {sponsor.url ? (
                    <a 
                      href={sponsor.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {sponsor.url}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>{sponsor.priority}</TableCell>
                <TableCell>
                  <Switch
                    checked={sponsor.is_active}
                    onCheckedChange={() => handleToggleActive(sponsor)}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(sponsor)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(sponsor.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Sponsor</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this sponsor? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
