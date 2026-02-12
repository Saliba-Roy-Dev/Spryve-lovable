import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import AdminGuard from '@/routes/AdminGuard';
import AdminProgramsTable from '@/components/admin/AdminProgramsTable';
import { ContentSanityCheck } from '@/components/admin/ContentSanityCheck';

export default function AdminProgramsPage() {
  return (
    <AdminGuard>
      <div className="p-6 space-y-6" style={{ paddingTop: 'calc(5rem + 2rem)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Programs</h1>
            <p className="text-muted-foreground">Manage startup programs and accelerators.</p>
          </div>
          <div className="flex items-center gap-2">
            <ContentSanityCheck contentType="programs" />
            <Button asChild variant="outline" size="sm">
              <Link to="/admin" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Admin Home
              </Link>
            </Button>
          </div>
        </div>

        <AdminProgramsTable />
      </div>
    </AdminGuard>
  );
}
