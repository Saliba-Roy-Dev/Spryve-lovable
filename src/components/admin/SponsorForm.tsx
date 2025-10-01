import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createSponsor, updateSponsor, Sponsor } from '@/lib/sponsors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const sponsorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  url: z.string().url('Must be a valid HTTPS URL').startsWith('https://', 'Must use HTTPS').optional().or(z.literal('')),
  logo_url: z.string().url('Must be a valid HTTPS URL').startsWith('https://', 'Must use HTTPS').optional().or(z.literal('')),
  kind: z.enum(['sponsor', 'program', 'partner']),
  priority: z.number().int().min(0),
  is_active: z.boolean(),
});

type SponsorFormData = z.infer<typeof sponsorSchema>;

type SponsorFormProps = {
  sponsor: Sponsor | null;
  open: boolean;
  onClose: () => void;
};

export default function SponsorForm({ sponsor, open, onClose }: SponsorFormProps) {
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SponsorFormData>({
    resolver: zodResolver(sponsorSchema),
    defaultValues: sponsor || {
      name: '',
      url: '',
      logo_url: '',
      kind: 'sponsor',
      priority: 100,
      is_active: true,
    },
  });

  const kind = watch('kind');
  const isActive = watch('is_active');

  const onSubmit = async (data: SponsorFormData) => {
    try {
      const payload = {
        ...data,
        url: data.url || null,
        logo_url: data.logo_url || null,
      };

      if (sponsor) {
        await updateSponsor(sponsor.id, payload);
        toast({
          title: 'Success',
          description: 'Sponsor updated successfully',
        });
      } else {
        await createSponsor(payload as Omit<Sponsor, 'id'>);
        toast({
          title: 'Success',
          description: 'Sponsor created successfully',
        });
      }
      onClose();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save sponsor',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{sponsor ? 'Edit Sponsor' : 'Add Sponsor'}</DialogTitle>
          <DialogDescription>
            {sponsor ? 'Update sponsor details below' : 'Create a new sponsor entry'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input id="name" {...register('name')} />
            {errors.name && (
              <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="url">URL (optional)</Label>
            <Input id="url" type="url" placeholder="https://example.com" {...register('url')} />
            {errors.url && (
              <p className="text-sm text-destructive mt-1">{errors.url.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="logo_url">Logo URL (optional)</Label>
            <Input id="logo_url" type="url" placeholder="https://example.com/logo.png" {...register('logo_url')} />
            {errors.logo_url && (
              <p className="text-sm text-destructive mt-1">{errors.logo_url.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="kind">Kind *</Label>
            <Select value={kind} onValueChange={(val) => setValue('kind', val as any)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sponsor">Sponsor</SelectItem>
                <SelectItem value="program">Program</SelectItem>
                <SelectItem value="partner">Partner</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="priority">Priority *</Label>
            <Input
              id="priority"
              type="number"
              {...register('priority', { valueAsNumber: true })}
            />
            {errors.priority && (
              <p className="text-sm text-destructive mt-1">{errors.priority.message}</p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={isActive}
              onCheckedChange={(checked) => setValue('is_active', checked)}
            />
            <Label htmlFor="is_active">Active</Label>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
