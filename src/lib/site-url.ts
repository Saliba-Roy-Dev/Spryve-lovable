/**
 * Site URL configuration for authentication redirects.
 * 
 * IMPORTANT: This must always resolve to the production domain.
 * Never hardcode localhost or preview domains.
 */

// Production site URL - this should be the primary domain
const PRODUCTION_SITE_URL = 'https://spryve.net';

/**
 * Get the site URL for authentication redirects.
 * Uses environment variable if set, otherwise falls back to production URL.
 * Never returns localhost or preview domains.
 */
export function getSiteUrl(): string {
  // Check for environment variable first
  const envUrl = import.meta.env.VITE_SITE_URL;
  
  if (envUrl && typeof envUrl === 'string') {
    // Validate that it's not localhost
    try {
      const url = new URL(envUrl);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
        console.warn('[getSiteUrl] VITE_SITE_URL contains localhost, using production URL instead');
        return PRODUCTION_SITE_URL;
      }
      return envUrl;
    } catch {
      console.warn('[getSiteUrl] VITE_SITE_URL is invalid, using production URL');
      return PRODUCTION_SITE_URL;
    }
  }
  
  // No environment variable - use production URL
  return PRODUCTION_SITE_URL;
}

/**
 * Build the full redirect URL for password reset.
 */
export function getPasswordResetRedirectUrl(): string {
  return `${getSiteUrl()}/auth/callback?next=/auth/reset-password`;
}

/**
 * Build the full redirect URL for email verification.
 */
export function getEmailVerificationRedirectUrl(): string {
  return `${getSiteUrl()}/auth/callback?next=/`;
}

/**
 * Build the full redirect URL for magic link login.
 */
export function getMagicLinkRedirectUrl(): string {
  return `${getSiteUrl()}/auth/callback?next=/dashboard`;
}
