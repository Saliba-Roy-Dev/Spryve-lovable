import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useBanners } from "@/hooks/useBanners";
import { Button } from "@/components/ui/button";
import { Plus, Loader2, Home, Upload, RefreshCw, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BannersTableDnd } from "@/components/admin/BannersTableDnd";
import { BannerFormDialog } from "@/components/admin/BannerFormDialog";
import { BulkBannerUpload } from "@/components/admin/BulkBannerUpload";
import type { Database } from "@/integrations/supabase/types";

type Banner = Database['public']['Tables']['banners']['Row'];
type BannerInsert = Database['public']['Tables']['banners']['Insert'];
type BannerUpdate = Database['public']['Tables']['banners']['Update'];

export default function AdminBanners() {
  const { isAdmin, checking } = useIsAdmin();
  const { toast } = useToast();
  const {
    data: banners,
    isLoading: loading,
    isError,
    error: fetchError,
    isEmpty,
    isSessionPending,
    refetch: fetchBanners,
  } = useBanners({ scope: 'admin' });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);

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

      // Refetch to get accurate server state
      fetchBanners();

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
    }
  };

  const handleReorder = async (newOrder: Banner[]) => {
    try {
      const updates = newOrder.map((banner, index) => ({
        id: banner.id,
        priority: index + 1
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from('banners')
          .update({ priority: update.priority })
          .eq('id', update.id);

        if (error) throw error;
      }

      fetchBanners();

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
      fetchBanners(); // Revert to server state
    }
  };

  const handleDuplicate = (banner: Banner) => {
    const duplicateData: Partial<Banner> = {
      type: banner.type,
      name: banner.name ? `${banner.name} (Copy)` : null,
      logo_url: banner.logo_url,
      logo_url_light: banner.logo_url_light,
      logo_url_dark: banner.logo_url_dark,
      link: banner.link,
      priority: banner.priority + 1,
      is_active: false,
    };
    setEditingBanner(duplicateData as Banner);
    setDialogOpen(true);
  };

  // Show spinner while admin check OR session resolution is in flight
  if (checking || isSessionPending) {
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

      {/* Error state with retry */}
      {isError && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-muted-foreground">
            {fetchError?.message ?? "Failed to load banners"}
          </p>
          <Button variant="outline" onClick={fetchBanners}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        </div>
      )}

      {/* Loading state */}
      {!isError && loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}

      {/* Table — shows "No banners found" only when query succeeded with 0 rows */}
      {!isError && !loading && (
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
            if (editingBanner && 'id' in editingBanner && 'created_at' in editingBanner) {
              await handleUpdate(editingBanner.id, banner as BannerUpdate);
            } else {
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
