import { supabase } from "@/integrations/supabase/client";

export type AuditAction =
  | 'admin_added'
  | 'admin_removed'
  | 'admin_role_changed'
  | 'settings_updated'
  | 'content_created'
  | 'content_updated'
  | 'content_deleted'
  | 'payment_verified'
  | 'subscription_modified';

export interface AuditMetadata {
  [key: string]: any;
}

/**
 * Log an admin action to the activity_log table
 */
export async function logAdminAction(
  action: AuditAction,
  subjectType: string,
  subjectId: string,
  metadata?: AuditMetadata
) {
  try {
    const { error } = await supabase.rpc('log_admin_action', {
      p_action: action,
      p_subject_type: subjectType,
      p_subject_id: subjectId,
      p_metadata: metadata || {},
    });

    if (error) {
      console.error('Failed to log admin action:', error);
    }
  } catch (error) {
    console.error('Error logging admin action:', error);
  }
}
