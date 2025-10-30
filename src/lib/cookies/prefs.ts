export type CookiePrefs = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export type CookiePrefsPartial = Partial<Omit<CookiePrefs, "updatedAt">>;

export const COOKIE_PREFS_KEY = "ignitia.cookiePrefs.v1";

// --- In-memory cache ---
let _cookiePrefs: CookiePrefs | null = null;
let _readyResolvers: Array<(prefs: CookiePrefs) => void> = [];

// Migration utility: migrate old cookie keys (v0 → v1)
function migrateOldPrefs(): CookiePrefs | null {
  if (typeof window === "undefined") return null;
  const oldKeys = ["ignitia_cookie_consent", "cookiePrefs", "cookie_consent"];
  for (const key of oldKeys) {
    const val = localStorage.getItem(key);
    if (val) {
      try {
        const old = JSON.parse(val);
        const migrated: CookiePrefs = {
          essential: true,
          analytics: !!old.analytics || !!old.analyticsCookies,
          marketing: !!old.marketing || !!old.marketingCookies,
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(migrated));
        oldKeys.forEach((k) => localStorage.removeItem(k));
        return migrated;
      } catch {}
    }
  }
  return null;
}

/** Get current cookie prefs (hydrate if needed) */
export function getCookiePrefs(): CookiePrefs {
  if (_cookiePrefs) return _cookiePrefs;
  
  // Try migration first
  const migrated = migrateOldPrefs();
  if (migrated) {
    _cookiePrefs = migrated;
    return migrated;
  }
  
  const raw =
    typeof window !== "undefined" ? localStorage.getItem(COOKIE_PREFS_KEY) : null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      _cookiePrefs = {
        essential: true,
        analytics: !!parsed.analytics,
        marketing: !!parsed.marketing,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
      return _cookiePrefs;
    } catch {}
  }
  _cookiePrefs = {
    essential: true,
    analytics: false,
    marketing: false,
    updatedAt: new Date().toISOString(),
  };
  return _cookiePrefs;
}

/** Check if user has made a choice */
export function hasCookiePrefs(): boolean {
  if (typeof window === "undefined") return false;
  // Check both new and old keys
  return !!(
    localStorage.getItem(COOKIE_PREFS_KEY) ||
    localStorage.getItem("ignitia_cookie_consent")
  );
}

/** Set and persist new preferences */
export function setCookiePrefs(partial: CookiePrefsPartial): CookiePrefs {
  const current = getCookiePrefs();
  _cookiePrefs = {
    essential: true,
    analytics: partial.analytics ?? current.analytics,
    marketing: partial.marketing ?? current.marketing,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(_cookiePrefs));
    window.dispatchEvent(
      new CustomEvent("cookie-prefs-changed", { detail: _cookiePrefs })
    );
  }
  return _cookiePrefs!;
}

/** Subscribe once when prefs are ready */
export function onCookiePrefsReady(cb: (prefs: CookiePrefs) => void) {
  if (_cookiePrefs) return cb(_cookiePrefs);
  _readyResolvers.push(cb);
}

/** Called after hydration */
export function _resolveCookiePrefsReady() {
  const prefs = getCookiePrefs();
  _readyResolvers.forEach((r) => r(prefs));
  _readyResolvers = [];
}

// Optional stubs for analytics/marketing initialization
export function initAnalytics() {
  // Add Google Analytics or other analytics initialization here
  console.log("Analytics initialized");
}

export function disableAnalytics() {
  // Disable analytics tracking
  console.log("Analytics disabled");
}

export function initMarketing() {
  // Add marketing pixels initialization here
  console.log("Marketing initialized");
}

export function disableMarketing() {
  // Disable marketing tracking
  console.log("Marketing disabled");
}
