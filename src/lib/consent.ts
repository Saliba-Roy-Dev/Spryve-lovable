export interface CookieConsent {
  essential: true;
  analytics: boolean;
  marketing: boolean;
}

export function getConsent(): CookieConsent | null {
  try {
    const cookie = document.cookie
      .split("; ")
      .find((x) => x.startsWith("spryve_cookie_consent=") || x.startsWith("ignitia_cookie_consent="));
    
    if (!cookie) return null;
    
    const value = cookie.split("=")[1];
    return JSON.parse(decodeURIComponent(value));
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  const consent = getConsent();
  return consent?.analytics ?? false;
}

export function hasMarketingConsent(): boolean {
  const consent = getConsent();
  return consent?.marketing ?? false;
}
