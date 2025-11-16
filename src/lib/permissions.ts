export type AdminRole = 'super_admin' | 'editor' | 'viewer';

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

export const ADMIN_ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  super_admin: 'Full access - can manage all settings, users, and content',
  editor: 'Can create and edit content, but cannot manage users or settings',
  viewer: 'Read-only access - can view admin panels but cannot make changes',
};

export interface AdminPermissions {
  canManageAdmins: boolean;
  canEditContent: boolean;
  canViewAdmin: boolean;
  canManagePaymentSettings: boolean;
  canViewAnalytics: boolean;
  canViewAuditLog: boolean;
}

export function getPermissions(role?: AdminRole): AdminPermissions {
  if (!role) {
    return {
      canManageAdmins: false,
      canEditContent: false,
      canViewAdmin: false,
      canManagePaymentSettings: false,
      canViewAnalytics: false,
      canViewAuditLog: false,
    };
  }

  switch (role) {
    case 'super_admin':
      return {
        canManageAdmins: true,
        canEditContent: true,
        canViewAdmin: true,
        canManagePaymentSettings: true,
        canViewAnalytics: true,
        canViewAuditLog: true,
      };
    case 'editor':
      return {
        canManageAdmins: false,
        canEditContent: true,
        canViewAdmin: true,
        canManagePaymentSettings: false,
        canViewAnalytics: true,
        canViewAuditLog: false,
      };
    case 'viewer':
      return {
        canManageAdmins: false,
        canEditContent: false,
        canViewAdmin: true,
        canManagePaymentSettings: false,
        canViewAnalytics: true,
        canViewAuditLog: false,
      };
  }
}
