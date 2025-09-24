import * as React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin } from '@/lib/roles';
import AdminResourcesTable from '@/components/admin/AdminResourcesTable';
import { Loader2 } from 'lucide-react';

export default function OrgAdminPage() {
  const { user, loading: authLoading, isAdmin: userIsAdmin } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // For now, check if user is admin (this can be expanded later with org-specific roles)
  if (!userIsAdmin) {
    return (
      <div className="p-6">
        <div className="text-sm text-destructive">403 – Admins only.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold">Admin Panel</h1>
      <div className="grid gap-6">
        <AdminResourcesTable />
      </div>
    </div>
  );
}