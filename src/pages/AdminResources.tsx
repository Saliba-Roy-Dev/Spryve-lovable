import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import AdminGuard from '@/routes/AdminGuard';
import AdminResourcesTable from '@/components/admin/AdminResourcesTable';
import { ContentSanityCheck } from '@/components/admin/ContentSanityCheck';

export default function AdminResourcesPage() {
  return (
    <AdminGuard>
      <div className="p-6 space-y-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Resources</h1>
            <p className="text-muted-foreground">Manage all resources shown on the platform.</p>
          </div>
          <div className="flex items-center gap-2">
            <ContentSanityCheck contentType="resources" />
            <Button asChild variant="outline" size="sm">
              <Link to="/admin" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Admin Home
              </Link>
            </Button>
          </div>
        </div>

        <AdminResourcesTable />
      </div>
    </AdminGuard>
  );
}
