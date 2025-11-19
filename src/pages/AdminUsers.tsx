import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/ui/navigation";
import Footer from "@/components/ui/footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useAdminRole } from "@/hooks/useAdminRole";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Trash2, UserPlus, Shield, Users as UsersIcon } from "lucide-react";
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
import { AdminRole, ADMIN_ROLE_LABELS, ADMIN_ROLE_DESCRIPTIONS } from "@/lib/permissions";
import { logAdminAction } from "@/lib/audit";

interface AdminUser {
  user_id: string;
  role: AdminRole;
  created_at: string;
  created_by: string | null;
  email?: string;
}

interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  is_premium: boolean;
  premium_until: string | null;
  created_at: string;
  phone?: string | null;
}

const AdminUsers = () => {
  const { user } = useAuth();
  const { permissions, checking } = useAdminRole();
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>("viewer");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<UserProfile | null>(null);

  useEffect(() => {
    document.title = "Admin Users - Ignitia";
  }, []);

  useEffect(() => {
    if (!checking && !permissions.canViewAdmin) {
      navigate("/dashboard");
      toast.error("Access denied");
    }
  }, [permissions.canViewAdmin, checking, navigate]);

  useEffect(() => {
    if (!user || !permissions.canViewAdmin) return;
    fetchAdmins();
    fetchAllUsers();
  }, [user, permissions.canViewAdmin]);

  async function fetchAdmins() {
    try {
      setLoading(true);
      
      const { data: adminData, error } = await supabase
        .from("admin_users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (adminData && adminData.length > 0) {
        const userIds = adminData.map(a => a.user_id);
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, email")
          .in("id", userIds);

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

  async function fetchAllUsers() {
    try {
      setLoadingUsers(true);
      
      const { data: profilesData, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch phone numbers from signup_info
      if (profilesData && profilesData.length > 0) {
        const userIds = profilesData.map(p => p.id);
        const { data: signupData } = await supabase
          .from("signup_info")
          .select("user_id, phone")
          .in("user_id", userIds);

        // Merge phone data with profiles
        const enrichedUsers = profilesData.map(profile => ({
          ...profile,
          phone: signupData?.find(s => s.user_id === profile.id)?.phone || null,
        }));

        setAllUsers(enrichedUsers);
      } else {
        setAllUsers([]);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  }

  async function handleAddAdmin() {
    if (!newAdminEmail.trim()) {
      toast.error("Please enter an email address");
      return;
    }

    try {
      setAddingAdmin(true);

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

      const { data: existing } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (existing) {
        toast.error("This user is already an admin");
        return;
      }

      const { error: insertError } = await supabase
        .from("admin_users")
        .insert([{
          user_id: profile.id,
          role: newAdminRole,
          created_by: user?.id
        }]);

      if (insertError) throw insertError;

      await logAdminAction('admin_added', 'user', profile.id, {
        email: profile.email,
        role: newAdminRole,
        added_by: user?.email,
      });

      toast.success(`${profile.email} has been granted ${ADMIN_ROLE_LABELS[newAdminRole]} access`);
      setNewAdminEmail("");
      setNewAdminRole("viewer");
      fetchAdmins();
    } catch (error) {
      console.error("Failed to add admin:", error);
      toast.error("Failed to add admin user");
    } finally {
      setAddingAdmin(false);
    }
  }

  async function handleDeleteAdmin(userId: string) {
    if (userId === user?.id) {
      toast.error("You cannot remove your own admin access");
      return;
    }

    try {
      const adminUser = admins.find(a => a.user_id === userId);

      const { error } = await supabase
        .from("admin_users")
        .delete()
        .eq("user_id", userId);

      if (error) throw error;

      await logAdminAction('admin_removed', 'user', userId, {
        email: adminUser?.email,
        removed_by: user?.email,
      });

      toast.success("Admin access has been revoked");
      fetchAdmins();
    } catch (error) {
      console.error("Failed to delete admin:", error);
      toast.error("Failed to remove admin user");
    }
  }

  async function handleRoleChange(userId: string, oldRole: AdminRole, newRole: AdminRole) {
    if (oldRole === newRole) return;

    try {
      const adminUser = admins.find(a => a.user_id === userId);

      const { error } = await supabase
        .from("admin_users")
        .update({ role: newRole })
        .eq("user_id", userId);

      if (error) throw error;

      await logAdminAction('admin_role_changed', 'user', userId, {
        email: adminUser?.email,
        old_role: oldRole,
        new_role: newRole,
        changed_by: user?.email,
      });

      toast.success(`Role changed to ${ADMIN_ROLE_LABELS[newRole]}`);
      fetchAdmins();
    } catch (error) {
      console.error("Failed to change role:", error);
      toast.error("Failed to change admin role");
    }
  }

  async function handleDeleteUser(userId: string) {
    try {
      const { error } = await supabase.auth.admin.deleteUser(userId);
      
      if (error) throw error;

      await logAdminAction("content_deleted", "user", userId, {
        action: "delete_user_account",
      });

      toast.success("User account deleted successfully");
      setDeleteUserTarget(null);
      fetchAllUsers();
      fetchAdmins(); // Refresh admins too in case the deleted user was an admin
    } catch (error: any) {
      console.error("Failed to delete user:", error);
      toast.error(error.message || "Failed to delete user account");
    }
  }

  if (checking || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1 container py-8" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
          <Skeleton className="h-12 w-64 mb-6" />
          <Skeleton className="h-64 w-full" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="min-h-screen flex flex-col">
        <Navigation />
        
        <main className="flex-1 container py-8 space-y-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/admin")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
              <p className="text-muted-foreground">
                Manage users and admin access
              </p>
            </div>
          </div>

          <Tabs defaultValue="users" className="space-y-6">
            <TabsList>
              <TabsTrigger value="users">All Users</TabsTrigger>
              <TabsTrigger value="admins">Admin Users</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <UsersIcon className="h-5 w-5" />
                    <CardTitle>All Users</CardTitle>
                  </div>
                  <CardDescription>View and manage user accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingUsers ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : allUsers.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No users found</p>
                  ) : (
                    <div className="space-y-4">
                      {allUsers.map((userProfile) => (
                        <div 
                          key={userProfile.id} 
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{userProfile.full_name || "No name"}</p>
                              {userProfile.is_premium && (
                                <Badge variant="default">Premium</Badge>
                              )}
                              {userProfile.id === user?.id && (
                                <Badge variant="outline" className="text-xs">You</Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground space-y-0.5">
                              <p>{userProfile.email || "No email"}</p>
                              {userProfile.phone && (
                                <p>{userProfile.phone}</p>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Joined {format(new Date(userProfile.created_at), "PPP")}
                              {userProfile.premium_until && (
                                <> • Premium until {format(new Date(userProfile.premium_until), "PPP")}</>
                              )}
                            </p>
                          </div>
                          {permissions.canManageAdmins && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeleteUserTarget(userProfile)}
                              disabled={userProfile.id === user?.id}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Account
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="admins" className="space-y-6">
              {permissions.canManageAdmins && (
                <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Add New Admin
                </CardTitle>
                <CardDescription>
                  Grant admin access to a user by entering their email address and selecting a role
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    disabled={addingAdmin}
                    className="flex-1"
                  />
                  <Select
                    value={newAdminRole}
                    onValueChange={(value) => setNewAdminRole(value as AdminRole)}
                    disabled={addingAdmin}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ADMIN_ROLE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={handleAddAdmin}
                    disabled={!newAdminEmail || addingAdmin}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add Admin
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  {ADMIN_ROLE_DESCRIPTIONS[newAdminRole]}
                </p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Current Admins
              </CardTitle>
              <CardDescription>
                {admins.length} {admins.length === 1 ? 'admin' : 'admins'} with access to the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {admins.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No admin users found
                </p>
              ) : (
                <div className="space-y-4">
                  {admins.map((admin) => (
                    <div
                      key={admin.user_id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{admin.email}</p>
                          {admin.user_id === user?.id && (
                            <Badge variant="outline" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Badge variant={admin.role === 'super_admin' ? 'default' : admin.role === 'editor' ? 'secondary' : 'outline'}>
                            {ADMIN_ROLE_LABELS[admin.role]}
                          </Badge>
                          <span>•</span>
                          <span>Added {format(new Date(admin.created_at), 'MMM dd, yyyy')}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {permissions.canManageAdmins && admin.user_id !== user?.id && (
                          <Select
                            value={admin.role}
                            onValueChange={(newRole) => handleRoleChange(admin.user_id, admin.role, newRole as AdminRole)}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-background border border-border z-50">
                              {Object.entries(ADMIN_ROLE_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                  {label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                        {permissions.canManageAdmins && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(admin.user_id)}
                            disabled={admin.user_id === user?.id}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
            </TabsContent>
          </Tabs>
        </main>

        <Footer />

        {/* Delete Admin Confirmation Dialog */}
        <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Admin Access?</AlertDialogTitle>
              <AlertDialogDescription>
                This will revoke admin access for this user. They will no longer be able to access admin features.
                This action can be reversed by re-adding them as an admin.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (deleteTarget) {
                    handleDeleteAdmin(deleteTarget);
                    setDeleteTarget(null);
                  }
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Remove Access
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete User Account Confirmation Dialog */}
        <AlertDialog open={deleteUserTarget !== null} onOpenChange={(open) => !open && setDeleteUserTarget(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete User Account</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to permanently delete the account for{" "}
                <strong>{deleteUserTarget?.email}</strong>? This action cannot be undone.
                All user data, subscriptions, and content will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteUserTarget && handleDeleteUser(deleteUserTarget.id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete Account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminGuard>
  );
};

export default AdminUsers;
