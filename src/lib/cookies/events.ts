/**
 * Opens the cookie settings modal
 * Can be called from anywhere in the app
 */
export function openCookieSettings() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-cookie-settings"));
  }
}
