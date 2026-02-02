/**
 * URL validation utilities for admin forms.
 * Prevents saving unsafe/invalid URLs like localhost, private IPs, etc.
 */

// Private/local IP ranges and hostnames to block
const BLOCKED_HOSTNAMES = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
];

// Private IP ranges (simplified check)
const PRIVATE_IP_PATTERNS = [
  /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/, // 10.x.x.x
  /^172\.(1[6-9]|2[0-9]|3[0-1])\.\d{1,3}\.\d{1,3}$/, // 172.16.x.x - 172.31.x.x
  /^192\.168\.\d{1,3}\.\d{1,3}$/, // 192.168.x.x
];

export interface UrlValidationResult {
  isValid: boolean;
  error?: string;
  normalizedUrl?: string;
}

/**
 * Validates a URL and returns the result with optional normalized URL.
 * - Blocks localhost, private IPs, and invalid URLs
 * - Auto-adds https:// if missing
 */
export function validateUrl(url: string): UrlValidationResult {
  if (!url || url.trim() === '') {
    return { isValid: false, error: 'URL is required' };
  }

  let normalizedUrl = url.trim();

  // Auto-add https:// if no protocol
  if (!normalizedUrl.match(/^https?:\/\//i)) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  // Try to parse as URL
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    return { isValid: false, error: 'Invalid URL format' };
  }

  // Check for blocked hostnames
  const hostname = parsedUrl.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    return { isValid: false, error: `URLs with "${hostname}" are not allowed` };
  }

  // Check for private IP ranges
  for (const pattern of PRIVATE_IP_PATTERNS) {
    if (pattern.test(hostname)) {
      return { isValid: false, error: 'Private/local IP addresses are not allowed' };
    }
  }

  // Ensure it's http or https
  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return { isValid: false, error: 'Only http:// and https:// URLs are allowed' };
  }

  return { isValid: true, normalizedUrl };
}

/**
 * Validates a URL and throws an error if invalid.
 * Returns the normalized URL if valid.
 */
export function validateUrlOrThrow(url: string): string {
  const result = validateUrl(url);
  if (!result.isValid) {
    throw new Error(result.error);
  }
  return result.normalizedUrl!;
}
