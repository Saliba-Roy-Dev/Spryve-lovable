import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, Home, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BannersTableDnd } from "@/components/admin/BannersTableDnd";
import { BannerFormDialog } from "@/components/admin/BannerFormDialog";
import { BulkBannerUpload } from "@/components/admin/BulkBannerUpload";
import type { Database } from "@/integrations/supabase/types";

type Banner = Database['public']['Tables']['banners']['Row'];
type BannerInsert = Database['public']['Tables']['banners']['Insert'];
type BannerUpdate = Database['public']['Tables']['banners']['Update'];

export default function AdminBanners() {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const { toast } = useToast();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

  useEffect(() => {
    if (!checking && isAdmin) {
      fetchBanners();
    }
  }, [checking, isAdmin]);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .order('priority', { ascending: true });

      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
      toast({
        title: "Error",
        description: "Failed to load banners",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (banner: BannerInsert) => {
    try {
      const { error } = await supabase
        .from('banners')
        .insert(banner);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Banner created successfully",
      });
      
      await fetchBanners(); // Refresh list
      setDialogOpen(false);
      setEditingBanner(null);
    } catch (error: any) {
      console.error('Error creating banner:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create banner",
        variant: "destructive",
      });
      throw error; // Keep modal open on error
    }
  };

  const handleUpdate = async (id: string, updates: BannerUpdate) => {
    try {
      const { error } = await supabase
        .from('banners')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Banner updated successfully",
      });
      
      await fetchBanners(); // Refresh list
      setDialogOpen(false);
      setEditingBanner(null);
    } catch (error: any) {
      console.error('Error updating banner:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update banner",
        variant: "destructive",
      });
      throw error; // Keep modal open on error
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('banners')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Banner deleted successfully",
      });
      
      await fetchBanners(); // Refresh list
    } catch (error: any) {
      console.error('Error deleting banner:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete banner",
        variant: "destructive",
      });
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('banners')
        .update({ is_active: !currentActive })
        .eq('id', id);

      if (error) throw error;

      // Optimistically update local state
      setBanners(prev => prev.map(b => 
        b.id === id ? { ...b, is_active: !currentActive } : b
      ));

      toast({
        title: "Success",
        description: `Banner ${!currentActive ? 'activated' : 'deactivated'} successfully`,
      });
    } catch (error: any) {
      console.error('Error toggling banner:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update banner status",
        variant: "destructive",
      });
      // Revert on error
      await fetchBanners();
    }
  };

  const handleReorder = async (newOrder: Banner[]) => {
    const previousBanners = [...banners];
    
    try {
      // Optimistically update UI
      setBanners(newOrder);

      // Update priorities in database
      const updates = newOrder.map((banner, index) => ({
        id: banner.id,
        priority: index + 1
      }));

      // Batch update all priorities
      for (const update of updates) {
        const { error } = await supabase
          .from('banners')
          .update({ priority: update.priority })
          .eq('id', update.id);

        if (error) throw error;
      }

      toast({
        title: "Success",
        description: "Banner order updated successfully",
      });
    } catch (error: any) {
      console.error('Error reordering banners:', error);
      toast({
        title: "Error",
        description: "Failed to save new order. Please try again.",
        variant: "destructive",
      });
      // Revert to previous order
      setBanners(previousBanners);
    }
  };

  const handleDuplicate = (banner: Banner) => {
    // Create a copy of the banner data for creating a new banner
    const duplicateData: Partial<Banner> = {
      type: banner.type,
      name: banner.name ? `${banner.name} (Copy)` : null,
      logo_url: banner.logo_url,
      logo_url_light: banner.logo_url_light,
      logo_url_dark: banner.logo_url_dark,
      link: banner.link,
      priority: banner.priority + 1,
      is_active: false, // Set to inactive by default for review
    };

    // Open the form dialog in create mode with duplicated data (cast as Banner to pass to modal)
    setEditingBanner(duplicateData as Banner);
    setDialogOpen(true);
  };

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg">Access denied. Admin privileges required.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Banners Management</h1>
          <p className="text-muted-foreground mt-2">
            Manage partners, programs, and category banners
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Home
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => setBulkUploadOpen(true)}
          >
            <Upload className="h-4 w-4 mr-2" />
            Bulk Upload
          </Button>
          <Button onClick={() => {
            setEditingBanner(null);
            setDialogOpen(true);
          }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Banner
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <BannersTableDnd
          banners={banners}
          onEdit={(banner) => {
            setEditingBanner(banner);
            setDialogOpen(true);
          }}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
          onReorder={handleReorder}
        />
      )}

      <BannerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        banner={editingBanner}
        onSave={async (banner) => {
          try {
            // Check if we're editing an existing banner (has id and created_at)
            if (editingBanner && 'id' in editingBanner && 'created_at' in editingBanner) {
              await handleUpdate(editingBanner.id, banner as BannerUpdate);
            } else {
              // Creating new banner (including duplicates)
              await handleCreate(banner as BannerInsert);
            }
          } catch (error) {
            // Error handled in handleCreate/handleUpdate, modal stays open
          }
        }}
      />

      <BulkBannerUpload
        open={bulkUploadOpen}
        onOpenChange={setBulkUploadOpen}
        onComplete={() => {
          fetchBanners();
          setBulkUploadOpen(false);
        }}
      />
    </div>
  );
}
