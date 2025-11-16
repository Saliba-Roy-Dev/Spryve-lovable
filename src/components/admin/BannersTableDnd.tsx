import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Edit, Trash2, GripVertical, ChevronUp, ChevronDown, Copy } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Database } from "@/integrations/supabase/types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type Banner = Database['public']['Tables']['banners']['Row'];

interface BannersTableProps {
  banners: Banner[];
  onEdit: (banner: Banner) => void;
  onDuplicate: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, currentActive: boolean) => void;
  onReorder: (newOrder: Banner[]) => void;
}

interface SortableRowProps {
  banner: Banner;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onEdit: (banner: Banner) => void;
  onDuplicate: (banner: Banner) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string, currentActive: boolean) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableRow({
  banner,
  index,
  isFirst,
  isLast,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  onMoveUp,
  onMoveDown,
}: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: banner.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'partner': return 'bg-blue-500';
      case 'program': return 'bg-green-500';
      case 'category': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell>
        <div className="flex items-center gap-1">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing touch-none"
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex flex-col">
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={onMoveUp}
              disabled={isFirst}
            >
              <ChevronUp className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0"
              onClick={onMoveDown}
              disabled={isLast}
            >
              <ChevronDown className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </TableCell>
      <TableCell>
        {(banner.logo_url_light || (!banner.logo_url_light && !banner.logo_url_dark && banner.logo_url)) ? (
          <div className="p-2 border border-border/20 rounded bg-muted/30 inline-block">
            <img 
              src={banner.logo_url_light || banner.logo_url || ''} 
              alt={`${banner.name || ''} light`} 
              className="h-12 w-auto object-contain max-w-[100px]"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div className="h-12 w-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground border-2 border-dashed">
            –
          </div>
        )}
      </TableCell>
      <TableCell>
        {banner.logo_url_dark ? (
          <div className="p-2 border border-border/20 rounded bg-muted/30 inline-block">
            <img 
              src={banner.logo_url_dark} 
              alt={`${banner.name || ''} dark`} 
              className="h-12 w-auto object-contain max-w-[100px]"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        ) : (
          <div className="h-12 w-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground border-2 border-dashed">
            –
          </div>
        )}
      </TableCell>
      <TableCell className="font-medium">{banner.name || '-'}</TableCell>
      <TableCell>
        <Badge className={getTypeColor(banner.type)}>
          {banner.type}
        </Badge>
      </TableCell>
      <TableCell className="max-w-[200px] truncate" title={banner.link || ''}>
        {banner.link ? (
          <a href={banner.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {banner.link}
          </a>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell>
        <Switch
          checked={banner.is_active}
          onCheckedChange={() => onToggleActive(banner.id, banner.is_active)}
        />
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(banner)}
            title="Edit banner"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDuplicate(banner)}
            title="Duplicate banner"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Banner</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{banner.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(banner.id)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TableCell>
    </TableRow>
  );
}

export function BannersTableDnd({ banners, onEdit, onDuplicate, onDelete, onToggleActive, onReorder }: BannersTableProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = banners.findIndex((b) => b.id === active.id);
      const newIndex = banners.findIndex((b) => b.id === over.id);

      const newOrder = arrayMove(banners, oldIndex, newIndex);
      onReorder(newOrder);
    }
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= banners.length) return;

    const newOrder = arrayMove(banners, index, newIndex);
    onReorder(newOrder);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">Order</TableHead>
              <TableHead className="w-[120px]">Light Logo</TableHead>
              <TableHead className="w-[120px]">Dark Logo</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[100px]">Type</TableHead>
              <TableHead className="w-[200px]">Link</TableHead>
              <TableHead className="w-[80px]">Active</TableHead>
              <TableHead className="text-right w-[120px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {banners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No banners found. Click "Add Banner" to create one.
                </TableCell>
              </TableRow>
            ) : (
              <SortableContext
                items={banners.map(b => b.id)}
                strategy={verticalListSortingStrategy}
              >
                {banners.map((banner, index) => (
                  <SortableRow
                    key={banner.id}
                    banner={banner}
                    index={index}
                    isFirst={index === 0}
                    isLast={index === banners.length - 1}
                    onEdit={onEdit}
                    onDuplicate={onDuplicate}
                    onDelete={onDelete}
                    onToggleActive={onToggleActive}
                    onMoveUp={() => moveItem(index, 'up')}
                    onMoveDown={() => moveItem(index, 'down')}
                  />
                ))}
              </SortableContext>
            )}
          </TableBody>
        </Table>
      </div>
    </DndContext>
  );
}
