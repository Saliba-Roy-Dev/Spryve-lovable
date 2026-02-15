import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Trash2, Edit2, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";

interface ComingSoonFeature {
  id: string;
  icon: string;
  title: string;
  description: string;
  detailed_description?: string;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
}

interface FeatureForm {
  icon: string;
  title: string;
  description: string;
  detailed_description: string;
  is_active: boolean;
  priority: number;
}

const emptyForm: FeatureForm = {
  icon: "Sparkles",
  title: "",
  description: "",
  detailed_description: "",
  is_active: true,
  priority: 100,
};

const AdminComingSoon = () => {
  const navigate = useNavigate();
  const { user, session } = useAuth();
  const { isAdmin, checking: checkingAdmin } = useIsAdmin();
  const [features, setFeatures] = useState<ComingSoonFeature[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<FeatureForm>({ ...emptyForm });

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const { data, error } = await supabase
        .from("coming_soon_features")
        .select("*")
        .order("priority", { ascending: true });

      if (error) throw error;
      setFeatures(data || []);
    } catch (error: any) {
      console.error("Failed to fetch features:", error);
      toast.error("Failed to load features. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id || !isAdmin) {
      toast.error("You must be an admin to manage Coming Soon features.");
      return;
    }

    if (!formData.title.trim() || !formData.description.trim() || !formData.icon.trim()) {
      toast.error("Please fill in all required fields (icon, title, description).");
      return;
    }

    setSaving(true);

    try {
      if (editingId) {
        // Update via edge function using fetch (PATCH not supported by invoke)
        const response = await fetch(
          `https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/coming-soon-admin`,
          {
            method: "PATCH",
            headers: {
              "Authorization": `Bearer ${session?.access_token}`,
              "Content-Type": "application/json",
              "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXdvYndzeWd4c2dzeXd3Y3VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0ODIwOTIsImV4cCI6MjA3MjA1ODA5Mn0.JTX5iGH8oyHBmIuPqbEqQBkNFTGXN83nO_tlfnOXFsk",
            },
            body: JSON.stringify({ id: editingId, ...formData }),
          }
        );
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || "Update failed");

        toast.success("Feature updated successfully");
      } else {
        // Create via edge function using fetch
        const response = await fetch(
          `https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/coming-soon-admin`,
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${session?.access_token}`,
              "Content-Type": "application/json",
              "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXdvYndzeWd4c2dzeXd3Y3VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0ODIwOTIsImV4cCI6MjA3MjA1ODA5Mn0.JTX5iGH8oyHBmIuPqbEqQBkNFTGXN83nO_tlfnOXFsk",
            },
            body: JSON.stringify(formData),
          }
        );
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.error || "Create failed");

        toast.success("Feature added successfully");
      }

      setFormData({ ...emptyForm });
      setEditingId(null);
      setShowAddForm(false);
      fetchFeatures();
    } catch (error: any) {
      console.error("Failed to save feature:", error);
      const msg = error?.message || "";
      if (msg.includes("Forbidden") || msg.includes("admin")) {
        toast.error("You must be an admin to manage Coming Soon features.");
      } else {
        toast.error("Failed to save feature. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (feature: ComingSoonFeature) => {
    setFormData({
      icon: feature.icon,
      title: feature.title,
      description: feature.description,
      detailed_description: feature.detailed_description || "",
      is_active: feature.is_active,
      priority: feature.priority,
    });
    setEditingId(feature.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this feature?")) return;

    try {
      const response = await fetch(
        `https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/coming-soon-admin?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${session?.access_token}`,
            "Content-Type": "application/json",
            "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXdvYndzeWd4c2dzeXd3Y3VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0ODIwOTIsImV4cCI6MjA3MjA1ODA5Mn0.JTX5iGH8oyHBmIuPqbEqQBkNFTGXN83nO_tlfnOXFsk",
          },
        }
      );

      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Delete failed");

      toast.success("Feature deleted successfully");
      fetchFeatures();
    } catch (error: any) {
      console.error("Failed to delete feature:", error);
      toast.error("Failed to delete feature. Please try again.");
    }
  };

  const handleCancel = () => {
    setFormData({ ...emptyForm });
    setEditingId(null);
    setShowAddForm(false);
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(
        `https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/coming-soon-admin`,
        {
          method: "PATCH",
          headers: {
            "Authorization": `Bearer ${session?.access_token}`,
            "Content-Type": "application/json",
            "apikey": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpraXdvYndzeWd4c2dzeXd3Y3VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0ODIwOTIsImV4cCI6MjA3MjA1ODA5Mn0.JTX5iGH8oyHBmIuPqbEqQBkNFTGXN83nO_tlfnOXFsk",
          },
          body: JSON.stringify({ id, is_active: !currentStatus }),
        }
      );
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "Update failed");

      toast.success(`Feature ${!currentStatus ? "activated" : "deactivated"}`);
      fetchFeatures();
    } catch (error: any) {
      console.error("Failed to update status:", error);
      toast.error("Failed to update status. Please try again.");
    }
  };

  if (loading || checkingAdmin) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Access denied. Admin privileges required.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8 pt-24">
        {/* Admin Debug (temporary) */}
        <div className="mb-4 px-3 py-2 rounded border border-border bg-muted/50 text-xs text-muted-foreground flex gap-4">
          <span>Signed in: {session ? "yes" : "no"}</span>
          <span>User ID: {user?.id ? user.id.substring(0, 8) : "N/A"}</span>
          <span>Admin: {isAdmin ? "true" : "false"}</span>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Coming Soon Features</h1>
            <p className="text-muted-foreground">
              Manage features displayed on the Coming Soon section
            </p>
          </div>
          <Button onClick={() => setShowAddForm(true)} disabled={showAddForm}>
            <Plus className="w-4 h-4 mr-2" />
            Add Feature
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{editingId ? "Edit Feature" : "Add New Feature"}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="icon">Icon Name (Lucide Icon)</Label>
                    <Input
                      id="icon"
                      value={formData.icon}
                      onChange={(e) =>
                        setFormData({ ...formData, icon: e.target.value })
                      }
                      placeholder="Sparkles, Compass, TrendingUp..."
                      required
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Visit <a href="https://lucide.dev/icons" target="_blank" rel="noopener noreferrer" className="underline">lucide.dev</a> for icon names
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority (lower = first)</Label>
                    <Input
                      id="priority"
                      type="number"
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({ ...formData, priority: parseInt(e.target.value) })
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="New Startup Tools"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Short Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Brief description shown in collapsed card..."
                    rows={2}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This appears in the collapsed card view
                  </p>
                </div>

                <div>
                  <Label htmlFor="detailed_description">Detailed Description</Label>
                  <Textarea
                    id="detailed_description"
                    value={formData.detailed_description}
                    onChange={(e) =>
                      setFormData({ ...formData, detailed_description: e.target.value })
                    }
                    placeholder="Detailed description shown when card is expanded..."
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    This appears when the card is clicked and expanded
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_active: checked })
                    }
                  />
                  <Label htmlFor="is_active">Active (visible on site)</Label>
                </div>

                <div className="flex gap-2">
                  <Button type="submit" disabled={saving}>
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? "Saving..." : editingId ? "Update" : "Add"} Feature
                  </Button>
                  <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {features.map((feature) => (
            <Card key={feature.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{feature.title}</h3>
                      <span className="text-xs px-2 py-1 rounded bg-muted">
                        Priority: {feature.priority}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-muted">
                        Icon: {feature.icon}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={feature.is_active}
                        onCheckedChange={() => toggleActive(feature.id, feature.is_active)}
                      />
                      <span className="text-sm text-muted-foreground">
                        {feature.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleEdit(feature)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(feature.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminComingSoon;
