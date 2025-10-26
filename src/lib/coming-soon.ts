import { User } from '@supabase/supabase-js';

export interface ComingSoonConfig {
  isGated: boolean;
  launchDate?: string;
  bypassParam: string;
}

export const getComingSoonConfig = (): {
  programs: ComingSoonConfig;
  resources: ComingSoonConfig;
  subscription: ComingSoonConfig;
} => {
  return {
    programs: {
      isGated: import.meta.env.VITE_GATE_PROGRAMS === 'true',
      launchDate: import.meta.env.VITE_LAUNCH_DATETIME,
      bypassParam: import.meta.env.VITE_PREVIEW_BYPASS_PARAM || 'preview',
    },
    resources: {
      isGated: import.meta.env.VITE_GATE_RESOURCES === 'true',
      launchDate: import.meta.env.VITE_LAUNCH_DATETIME,
      bypassParam: import.meta.env.VITE_PREVIEW_BYPASS_PARAM || 'preview',
    },
    subscription: {
      isGated: import.meta.env.VITE_GATE_SUBSCRIPTION === 'true',
      launchDate: import.meta.env.VITE_LAUNCH_DATETIME,
      bypassParam: import.meta.env.VITE_PREVIEW_BYPASS_PARAM || 'preview',
    },
  };
};

export const canBypassGate = (user: User | null, searchParams: URLSearchParams, config: ComingSoonConfig): boolean => {
  // Check preview parameter
  if (searchParams.get(config.bypassParam) === '1') {
    return true;
  }

  // Check if user is admin
  if (user?.user_metadata?.role === 'admin') {
    return true;
  }

  // Check if user email ends with company domain (optional - customize as needed)
  if (user?.email?.endsWith('@ignitiaglobal.com')) {
    return true;
  }

  return false;
};