/**
 * Resolves the appropriate banner logo URL based on the current theme.
 * Falls back gracefully to available logos in this order:
 * - If dark theme: logo_url_dark -> logo_url -> logo_url_light
 * - If light theme: logo_url_light -> logo_url -> logo_url_dark
 */

export interface BannerLogoData {
  logo_url?: string | null;
  logo_url_light?: string | null;
  logo_url_dark?: string | null;
}

export function resolveBannerLogo(
  item: BannerLogoData,
  theme?: 'light' | 'dark' | 'system' | null
): string {
  // Determine if we should show dark logo
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && typeof window !== 'undefined' && 
     window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  if (isDark) {
    // Dark theme priority: dark -> legacy -> light
    return (
      item.logo_url_dark ||
      item.logo_url ||
      item.logo_url_light ||
      ''
    );
  } else {
    // Light theme priority: light -> legacy -> dark
    return (
      item.logo_url_light ||
      item.logo_url ||
      item.logo_url_dark ||
      ''
    );
  }
}
