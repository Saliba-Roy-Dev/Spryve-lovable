import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Database, Shield, Image, Phone, Link2, Users, BarChart3, UserCog, ScrollText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Payment Verification</CardTitle>
                  <CardDescription className="text-xs">Review pending payments</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/payment-verification">
                  Open Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Database className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Payment Settings</CardTitle>
                  <CardDescription className="text-xs">Configure payment integration</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/payment-settings">
                  Open Settings
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Image className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Banners Management</CardTitle>
                  <CardDescription className="text-xs">Manage partners, programs & categories</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/banners">
                  Manage Banners
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Contact Settings</CardTitle>
                  <CardDescription className="text-xs">Update phone, email & links</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/contact-settings">
                  Manage Contact Info
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Link2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Payment Links</CardTitle>
                  <CardDescription className="text-xs">View order mappings</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/payment-links">
                  View Links
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Subscriptions</CardTitle>
                  <CardDescription className="text-xs">Manage user subscriptions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/subscriptions">
                  Manage Subscriptions
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Analytics</CardTitle>
                  <CardDescription className="text-xs">View usage statistics</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/analytics">
                  View Analytics
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <UserCog className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Admin Users</CardTitle>
                  <CardDescription className="text-xs">Manage admin access</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/users">
                  Manage Admins
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <ScrollText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Audit Log</CardTitle>
                  <CardDescription className="text-xs">View activity history</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/audit-log">
                  View Logs
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <AdminResourcesTable />
          <AdminProgramsTable />
        </div>
      </div>
    </AdminGuard>
  );
}