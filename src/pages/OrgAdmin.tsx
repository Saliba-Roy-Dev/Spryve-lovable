import React from 'react';
import AdminGuard from '@/routes/AdminGuard';
import AdminResourcesTable from '@/components/admin/AdminResourcesTable';

export default function OrgAdminPage() {
  return (
    <AdminGuard>
      <div className="p-6 space-y-6">
        <h1 className="text-xl font-semibold">Admin Panel</h1>
        <div className="grid gap-6">
          <AdminResourcesTable />
        </div>
      </div>
    </AdminGuard>
  );
}