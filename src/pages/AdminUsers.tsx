import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Trash2, UserPlus, Shield } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import AdminGuard from "@/routes/AdminGuard";
import { format } from "date-fns";

interface AdminUser {
  user_id: string;
  role: string;
  created_at: string;
  created_by: string | null;
  email?: string;
}

const AdminUsers = () => {
  const { user } = useAuth();
  const { isAdmin, checking } = useIsAdmin();
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Admin Users - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !isAdmin) {
      navigate("/dashboard");
      toast.error("Access denied");
    }
  }, [isAdmin, checking, navigate]);

  useEffect(() => {
    if (!user || !isAdmin) return;
    fetchAdmins();
  }, [user, isAdmin]);

  async function fetchAdmins() {
    try {
      setLoading(true);
      
      // Fetch admin users
      const { data: adminData, error } = await supabase
        .from("admin_users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch emails from auth.users via profiles table
      if (adminData && adminData.length > 0) {
        const userIds = adminData.map(a => a.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, email")
          .in("id", userIds);

        // Merge email data
        const adminsWithEmails = adminData.map(admin => ({
          ...admin,
          email: profilesData?.find(p => p.id === admin.user_id)?.email || "Unknown"
        }));

        setAdmins(adminsWithEmails);
      } else {
        setAdmins([]);
      }
    } catch (error) {
      console.error("Failed to fetch admins:", error);
      toast.error("Failed to load admin users");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddAdmin() {
    if (!newAdminEmail.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    try {
      setAddingAdmin(true);

      // First, find the user by email in profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, email")
        .eq("email", newAdminEmail.trim().toLowerCase())
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        toast.error("No user found with that email address");
        return;
      }

      // Check if already admin
      const { data: existing } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (existing) {
        toast.error("This user is already an admin");
        return;
      }

      // Add to admin_users
      const { error: insertError } = await supabase
        .from("admin_users")
        .insert({
          user_id: profile.id,
          role: "admin",
          created_by: user?.id
        });

      if (insertError) throw insertError;

      toast.success(`Added ${newAdminEmail} as admin`);
      setNewAdminEmail("");
      fetchAdmins();
    } catch (error: any) {
      console.error("Failed to add admin:", error);
      toast.error(error.message || "Failed to add admin");
    } finally {
      setAddingAdmin(false);
    }
  }

  async function handleDeleteAdmin(userId: string) {
    try {
      // Prevent self-deletion
      if (userId === user?.id) {
        toast.error("You cannot remove yourself as admin");
        return;
      }

      const { error } = await supabase
        .from("admin_users")
        .delete()
        .eq("user_id", userId);

      if (error) throw error;

      toast.success("Admin removed successfully");
      setDeleteTarget(null);
      fetchAdmins();
    } catch (error: any) {
      console.error("Failed to remove admin:", error);
      toast.error(error.message || "Failed to remove admin");
    }
  }

  if (checking || loading) {
    return (
      <AdminGuard>
        <div className="min-h-screen flex flex-col bg-background">
          <Navigation />
          <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(var(--header-h, 64px) + 3rem)' }}>
            <Skeleton className="h-12 w-64 mb-8" />
            <Skeleton className="h-96 w-full" />
          </main>
          <Footer />
        </div>
      </AdminGuard>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col bg-background">
        <Navigation />
        <main className="flex-1 container max-w-7xl mx-auto px-4 py-12" style={{ paddingTop: 'calc(var(--header-h, 64px) + 3rem)' }}>
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/admin")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Admin
              </Button>
            </div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Shield className="h-8 w-8" />
              Admin Users
            </h1>
            <p className="text-muted-foreground">
              Manage who has admin access to the system
            </p>
          </div>

          {/* Add Admin Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Add Admin
              </CardTitle>
              <CardDescription>
                Grant admin access to a user by their email address
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="user@example.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleAddAdmin();
                      }
                    }}
                  />
                </div>
                <div className="flex items-end">
                  <Button 
                    onClick={handleAddAdmin} 
                    disabled={addingAdmin || !newAdminEmail.trim()}
                  >
                    {addingAdmin ? "Adding..." : "Add Admin"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admins List */}
          <Card>
            <CardHeader>
              <CardTitle>Current Admins</CardTitle>
              <CardDescription>
                {admins.length} admin {admins.length === 1 ? "user" : "users"} with full system access
              </CardDescription>
            </CardHeader>
            <CardContent>
              {admins.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No admin users found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Email</th>
                        <th className="text-left py-3 px-4">Role</th>
                        <th className="text-left py-3 px-4">Added</th>
                        <th className="text-right py-3 px-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admins.map((admin) => (
                        <tr key={admin.user_id} className="border-b">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              {admin.email}
                              {admin.user_id === user?.id && (
                                <Badge variant="secondary" className="text-xs">
                                  You
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline">{admin.role}</Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            {format(new Date(admin.created_at), "MMM dd, yyyy")}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteTarget(admin.user_id)}
                              disabled={admin.user_id === user?.id}
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove Admin Access?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove admin privileges for this user. They will no longer have access to admin features.
                  This action can be reversed by adding them back as an admin.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteTarget && handleDeleteAdmin(deleteTarget)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Remove Admin
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </main>
        <Footer />
      </div>
    </AdminGuard>
  );
};

export default AdminUsers;
