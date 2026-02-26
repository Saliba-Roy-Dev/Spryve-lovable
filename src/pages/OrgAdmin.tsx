import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Database, Shield, Image, Phone, Link2, Users, BarChart3, UserCog, ScrollText, BookOpen, Briefcase, History, CreditCard, Mail, FileText, TrendingDown, Sparkles, GraduationCap, Network, Map, ExternalLink, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AdminGuard from '@/routes/AdminGuard';
import { supabase } from '@/integrations/supabase/client';
import { PaymentNotifications } from '@/components/admin/PaymentNotifications';
import { AdminHealthCheck } from '@/components/admin/AdminHealthCheck';

export default function OrgAdminPage() {
  const [resourceCount, setResourceCount] = useState<number | null>(null);
  const [programCount, setProgramCount] = useState<number | null>(null);

  useEffect(() => {
    const fetchCounts = async () => {
      const { count: resCount } = await supabase
        .from('resources')
        .select('*', { count: 'exact', head: true });
      
      const { count: progCount } = await supabase
        .from('programs')
        .select('*', { count: 'exact', head: true });
      
      setResourceCount(resCount);
      setProgramCount(progCount);
    };

    fetchCounts();
  }, []);

  return (
    <AdminGuard>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Admin Panel</h1>
          <div className="flex items-center gap-2">
            <PaymentNotifications />
            <Button asChild variant="outline" size="sm">
              <Link to="/" className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Link>
            </Button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                  <CreditCard className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Purpl Payments</CardTitle>
                  <CardDescription className="text-xs">View transactions & webhooks</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/purpl-payments">
                  View Payments
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow border-amber-500/20">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <History className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <CardTitle className="text-base">Pending Payments</CardTitle>
                  <CardDescription className="text-xs">Manually activate stuck payments</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/pending-payments">
                  Review Pending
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

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Resources</CardTitle>
                  <CardDescription className="text-xs">
                    {resourceCount !== null ? `${resourceCount} resources` : 'Manage resources'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/resources">
                  Manage Resources
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Programs</CardTitle>
                  <CardDescription className="text-xs">
                    {programCount !== null ? `${programCount} programs` : 'Manage programs'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/programs">
                  Manage Programs
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Newsletter Subscribers</CardTitle>
                  <CardDescription className="text-xs">Manage subscribers & send emails</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/newsletter">
                  Manage Subscribers
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Newsletter Issues</CardTitle>
                  <CardDescription className="text-xs">Create & publish newsletters</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/newsletter-issues">
                  Manage Issues
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingDown className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Unsubscribe Analytics</CardTitle>
                  <CardDescription className="text-xs">Track rates, reasons & trends</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/unsubscribe-analytics">
                  View Analytics
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Coming Soon Features</CardTitle>
                  <CardDescription className="text-xs">Manage upcoming announcements</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/coming-soon">
                  Manage Features
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <History className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Activity Dashboard</CardTitle>
                  <CardDescription className="text-xs">Recent changes & undo</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/activity-dashboard">
                  View Activity
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Skill Tracks</CardTitle>
                  <CardDescription className="text-xs">Manage skill tracks & items</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/items">
                  Manage Skill Tracks
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Network className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Founder Network</CardTitle>
                  <CardDescription className="text-xs">View user dashboard</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/dashboard">
                  Open Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Map className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">XML Sitemap</CardTitle>
                  <CardDescription className="text-xs">View generated sitemap for SEO</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <a 
                  href="https://jkiwobwsygxsgsywwcuf.supabase.co/functions/v1/generate-sitemap" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  View Sitemap
                  <ExternalLink className="h-3 w-3" />
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileDown className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base">Templates</CardTitle>
                  <CardDescription className="text-xs">Manage downloadable templates</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/admin/templates">
                  Manage Templates
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Health Check Panel */}
        <AdminHealthCheck />
      </div>
    </AdminGuard>
  );
}