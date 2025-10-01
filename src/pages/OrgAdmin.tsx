import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AdminGuard from '@/routes/AdminGuard';
import AdminResourcesTable from '@/components/admin/AdminResourcesTable';
import AdminProgramsTable from '@/components/admin/AdminProgramsTable';

export default function OrgAdminPage() {
  return (
    <AdminGuard>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Admin Panel</h1>
          <Button asChild variant="outline" size="sm">
            <Link to="/" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Home
            </Link>
          </Button>
        </div>
        <div className="grid gap-6">
          <AdminResourcesTable />
          <AdminProgramsTable />
        </div>
      </div>
    </AdminGuard>
  );
}