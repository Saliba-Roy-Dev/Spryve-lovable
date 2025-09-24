import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OrgRole } from '@/lib/roles';

interface OrgMember {
  user_id: string;
  role: OrgRole;
  profile?: {
    full_name?: string;
    email?: string;
  };
}

interface MembersManagerProps {
  orgId: string;
}

export default function MembersManager({ orgId }: MembersManagerProps) {
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMembers = async () => {
      try {
        const { data, error } = await supabase
          .from('org_members')
          .select(`
            user_id,
            role,
            profiles(full_name, email)
          `)
          .eq('org_id', orgId);

        if (error) {
          console.error('Error loading members:', error);
        } else {
          setMembers(data || []);
        }
      } catch (error) {
        console.error('Error loading members:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMembers();
  }, [orgId]);

  const updateRole = async (userId: string, role: OrgRole) => {
    try {
      const { error } = await supabase
        .from('org_members')
        .update({ role })
        .eq('org_id', orgId)
        .eq('user_id', userId);

      if (error) throw error;

      setMembers((prev) =>
        prev.map((member) =>
          member.user_id === userId ? { ...member, role } : member
        )
      );
    } catch (error) {
      console.error('Error updating role:', error);
    }
  };

  if (loading) {
    return (
      <div className="border rounded-2xl p-4">
        <h3 className="font-medium mb-2">Members</h3>
        <div className="text-sm">Loading members...</div>
      </div>
    );
  }

  return (
    <div className="border rounded-2xl p-4">
      <h3 className="font-medium mb-2">Members</h3>
      <div className="space-y-2">
        {members.map((member) => (
          <div
            key={member.user_id}
            className="flex items-center justify-between text-sm"
          >
            <div className="truncate flex-1 mr-2">
              <div className="font-medium">
                {member.profile?.full_name || 'Unknown User'}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {member.profile?.email || member.user_id}
              </div>
            </div>
            <Select
              value={member.role}
              onValueChange={(value: OrgRole) => updateRole(member.user_id, value)}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ))}
        {members.length === 0 && (
          <div className="text-sm text-muted-foreground">No members found</div>
        )}
      </div>
    </div>
  );
}