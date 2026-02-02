/**
 * Site URL configuration for authentication redirects.
 *
 * IMPORTANT:
 * - For password reset emails, we always want the primary domain.
 * - Do not fall back to localhost/preview domains.
 */

// Primary production domain (source of truth)
const PRODUCTION_SITE_URL = 'https://spryve.net';

/**
 * Returns the canonical site URL.
 *
 * Note: This intentionally does NOT read from env vars in this project.
 */
export function getSiteUrl(): string {
  return PRODUCTION_SITE_URL;
}

/**
 * Build the full redirect URL for password reset.
 */
export function getPasswordResetRedirectUrl(): string {
  return `${getSiteUrl()}/auth/callback?next=/reset-password`;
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
