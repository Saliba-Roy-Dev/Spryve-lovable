import React, { useEffect, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { isAdmin, OrgRole } from '@/lib/roles';
import AdminContentTable from '@/components/admin/AdminContentTable';
import MembersManager from '@/components/admin/MembersManager';
import ActivityList from '@/components/admin/ActivityList';
import { Loader2 } from 'lucide-react';

interface Organization {
  id: string;
  name: string;
  slug: string;
}

interface Membership {
  role: OrgRole;
}

export default function OrgAdminPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, loading: authLoading } = useAuth();
  const [org, setOrg] = useState<Organization | null>(null);
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrgData = async () => {
      if (!user || !slug) return;

      try {
        // First get the organization
        const { data: orgData, error: orgError } = await supabase
          .from('organizations')
          .select('id, name, slug')
          .eq('slug', slug)
          .single();

        if (orgError) {
          setError('Organization not found');
          return;
        }

        setOrg(orgData);

        // Then check user's membership and role
        const { data: membershipData, error: membershipError } = await supabase
          .from('org_members')
          .select('role')
          .eq('org_id', orgData.id)
          .eq('user_id', user.id)
          .single();

        if (membershipError) {
          setError('Access denied - not a member of this organization');
          return;
        }

        setMembership(membershipData);
      } catch (err) {
        setError('Failed to load organization data');
        console.error('Error loading org data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading) {
      loadOrgData();
    }
  }, [user, slug, authLoading]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-sm text-destructive">{error}</div>
      </div>
    );
  }

  if (!org || !membership) {
    return (
      <div className="p-6">
        <div className="text-sm">Organization not found.</div>
      </div>
    );
  }

  if (!isAdmin(membership.role)) {
    return (
      <div className="p-6">
        <div className="text-sm text-destructive">403 – Admins only.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-semibold">Admin · {org.name}</h1>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <AdminContentTable orgId={org.id} kind="resources" title="Resources" />
          <AdminContentTable orgId={org.id} kind="programs" title="Programs" />
          <AdminContentTable orgId={org.id} kind="podcasts" title="Podcasts" />
          <AdminContentTable orgId={org.id} kind="episodes" title="Episodes" />
        </div>
        <div className="space-y-6">
          <MembersManager orgId={org.id} />
          <ActivityList orgId={org.id} limit={50} />
        </div>
      </div>
    </div>
  );
}