/** Remembers in the browser whether the visitor already signed up or closed the popup. */

const CLAIMED = "ch-course-offer-claimed";
const DISMISSED = "ch-course-offer-dismissed";
/** After closing the popup, don't show it again for this long. */
const QUIET_MS = 14 * 24 * 60 * 60 * 1000;

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or storage blocked: the popup may show again, which is fine.
  }
}

export const markClaimed = () => write(CLAIMED, "1");
export const markDismissed = () => write(DISMISSED, String(Date.now()));

/** True when the popup should stay hidden: signed up, or closed recently. */
export function popupSuppressed() {
  if (read(CLAIMED)) return true;
  const at = Number(read(DISMISSED));
  return Number.isFinite(at) && at > 0 && Date.now() - at < QUIET_MS;
}
