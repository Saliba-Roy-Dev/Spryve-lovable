import { supabase } from '@/integrations/supabase/client';

export async function logAdminAction(
  action: string,
  subjectType: 'resource' | 'program',
  subjectId: string,
  changedFields: Record<string, any>,
  previousValues: Record<string, any>
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;

    await supabase.rpc('log_admin_action', {
      p_action: action,
      p_subject_type: subjectType,
      p_subject_id: subjectId,
      p_metadata: {
        changed_fields: changedFields,
        previous_values: previousValues,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error logging admin action:', error);
  }
}

export async function updateWithAudit<T extends Record<string, any>>(
  tableName: string,
  id: string,
  updates: Partial<T>,
  currentValues: T,
  subjectType: 'resource' | 'program'
) {
  // Store previous values
  const previousValues: Record<string, any> = {};
  Object.keys(updates).forEach(key => {
    if (key in currentValues) {
      previousValues[key] = currentValues[key as keyof T];
    }
  });

  // Log the action
  await logAdminAction(
    `update_${tableName}`,
    subjectType,
    id,
    updates,
    previousValues
  );

  return previousValues;
}
