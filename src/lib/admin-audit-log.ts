import { supabase } from '@/integrations/supabase/client';

/**
 * Log an admin action to the admin_audit_logs table.
 */
export async function logAuditAction(
  action: 'soft_delete' | 'restore' | 'permanent_delete',
  entityType: 'program' | 'resource',
  entityIds: string[]
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const rows = entityIds.map((entityId) => ({
      admin_id: user.id,
      action,
      entity_type: entityType,
      entity_id: entityId,
    }));

    const { error } = await supabase.from('admin_audit_logs' as any).insert(rows);
    if (error) console.error('Audit log error:', error);
  } catch (err) {
    console.error('Audit log error:', err);
  }
}
