const PREVIEW_ENTRY_KEY = "whimsical-writer:landing-preview-entry";

// Existing embedded previews can retain /sign-in from before the landing page
// was restored. Reset that stale entry once per tab, not on later auth visits.
export function resetStalePreviewEntry(
  browser: Window,
  baseUrl: string,
): boolean {
  if (browser.self === browser.top) return false;

  const base = baseUrl.replace(/\/$/, "");
  const signInPath = `${base}/sign-in`;
  const isStaleEntry =
    (browser.location.pathname === signInPath ||
      browser.location.pathname === `${signInPath}/`) &&
    !browser.location.search &&
    !browser.location.hash;

  try {
    if (browser.sessionStorage.getItem(PREVIEW_ENTRY_KEY)) return false;
    browser.sessionStorage.setItem(PREVIEW_ENTRY_KEY, "ready");
  } catch {
    console.warn("Unable to reset the preview entry: session storage is unavailable.");
    return false;
  }

  if (!isStaleEntry) return false;
  browser.history.replaceState(null, "", `${base}/`);
  return true;
}
