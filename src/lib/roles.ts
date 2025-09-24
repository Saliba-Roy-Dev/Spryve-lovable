export type OrgRole = 'owner' | 'admin' | 'editor' | 'viewer';

export const isAdmin = (role?: OrgRole) => role === 'owner' || role === 'admin';

export const canManageContent = (role?: OrgRole) => role === 'owner' || role === 'admin' || role === 'editor';

export const canViewOrg = (role?: OrgRole) => role === 'owner' || role === 'admin' || role === 'editor' || role === 'viewer';