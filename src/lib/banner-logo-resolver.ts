interface BannerLogo {
  logo_url: string;
  logo_url_light?: string | null;
  logo_url_dark?: string | null;
}

/**
 * Resolves the appropriate logo URL based on the current theme
 * Falls back to logo_url if theme-specific logos aren't available
 */
export function resolveBannerLogo(
  banner: BannerLogo,
  theme: 'light' | 'dark' | undefined
): string {
  if (!theme) return banner.logo_url;
  
  if (theme === 'light' && banner.logo_url_light) {
    return banner.logo_url_light;
  }
  
  if (theme === 'dark' && banner.logo_url_dark) {
    return banner.logo_url_dark;
  }
  
  return banner.logo_url;
}
