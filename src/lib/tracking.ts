/**
 * GTM dataLayer helpers for GAICC conference pages.
 * Mirrors creativity-house/frontend/lib/tracking.js so existing GTM triggers/tags work unchanged.
 * Tracking failures must never interrupt registration or payment.
 */

export const DEFAULT_GTM_ID = "GTM-T26L4MZX";
export const GAICC_CONTENT_NAME = "GAICC AI Governance Conference 2027";
export const GAICC_CONTENT_CATEGORY = "gaicc_conference";
export const GAICC_ITEM_ID = "gaicc-2027";

const PURCHASE_FIRED_KEY = "ch_gaicc_purchase_event_ids";

export type TrackingUserInput = {
  email?: string | null;
  phone?: string | null;
  country?: string | null;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

export type TrackingUserData = {
  email: string;
  phone: string;
  country: string;
  first_name: string;
  last_name: string;
};

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    google_tag_manager?: Record<string, unknown>;
  }
}

/**
 * Resolve GTM container ID from env.
 * Undefined → default container; empty string → disabled (local dev).
 */
export function resolveGtmId(raw: string | undefined = process.env.NEXT_PUBLIC_GTM_ID): string {
  if (raw === undefined) return DEFAULT_GTM_ID;
  return raw.trim();
}

export function createEventId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // fall through
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function splitName(fullName?: string | null): { firstName: string; lastName: string } {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  return { firstName: parts[0], lastName: parts.slice(1).join(" ") };
}

export function buildUserData(input: TrackingUserInput = {}): TrackingUserData {
  const split = splitName(input.name);
  const country = String(input.country || "").trim().toUpperCase();
  return {
    email: String(input.email || "").trim().toLowerCase(),
    phone: String(input.phone || "").trim(),
    country: /^[A-Z]{2}$/.test(country) ? country : "",
    first_name: String(input.firstName || "").trim() || split.firstName,
    last_name: String(input.lastName || "").trim() || split.lastName,
  };
}

export type PushOptions = {
  eventCallback?: () => void;
  eventTimeout?: number;
};

/**
 * Push a GTM dataLayer event using the shared schema. Never throws.
 */
export function pushDataLayer(
  eventName: string,
  eventId?: string,
  customData: Record<string, unknown> = {},
  userData: TrackingUserInput = {},
  options?: PushOptions,
): string {
  const id = eventId || createEventId();
  try {
    if (typeof window === "undefined") return id;
    window.dataLayer = window.dataLayer || [];

    // GA4: clear previous ecommerce object so items don't merge across events.
    if (customData && Object.prototype.hasOwnProperty.call(customData, "ecommerce")) {
      window.dataLayer.push({ ecommerce: null });
    }

    const payload: Record<string, unknown> = {
      event: eventName,
      event_id: id,
      user_data: buildUserData(userData),
      ...customData,
    };

    if (options?.eventCallback) {
      payload.eventCallback = options.eventCallback;
      if (options.eventTimeout !== undefined) {
        payload.eventTimeout = options.eventTimeout;
      }
    }

    window.dataLayer.push(payload);
  } catch {
    // Non-blocking: tracking must never break UX.
  }
  return id;
}

/**
 * Push an event and navigate via GTM's eventCallback with a timeout fallback
 * so the event is not lost on redirect and a blocked GTM never stops navigation.
 */
export function pushAndRedirect(
  eventName: string,
  customData: Record<string, unknown>,
  userData: TrackingUserInput,
  url: string,
  timeoutMs = 500,
  navigate: (target: string) => void = (target) => window.location.assign(target),
): string {
  let done = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const finish = () => {
    if (done) return;
    done = true;
    if (timer !== undefined) clearTimeout(timer);
    navigate(url);
  };

  if (typeof window === "undefined") {
    return createEventId();
  }

  timer = setTimeout(finish, timeoutMs);
  const id = pushDataLayer(eventName, undefined, customData, userData, {
    eventCallback: finish,
    eventTimeout: timeoutMs,
  });

  // If GTM isn't loaded (ad blocker or disabled), eventCallback will never run;
  // navigate on the next tick instead of making the user wait.
  if (!window.google_tag_manager) {
    setTimeout(finish, 0);
  }

  return id;
}

/**
 * Fire Purchase once per Stripe session id (sessionStorage guard).
 */
export function claimPurchaseEventOnce(sessionId: string): boolean {
  const id = String(sessionId || "").trim();
  if (!id || typeof window === "undefined") return false;

  try {
    const raw = window.sessionStorage.getItem(PURCHASE_FIRED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(parsed) ? parsed.map(String) : [];
    if (list.includes(id)) return false;
    list.push(id);
    window.sessionStorage.setItem(PURCHASE_FIRED_KEY, JSON.stringify(list.slice(-50)));
    return true;
  } catch {
    return true;
  }
}

export type PurchaseParams = {
  sessionId: string;
  value: number;
  currency: string;
  seats: number;
  userData?: TrackingUserInput;
};

/**
 * Client-side Purchase push. Fires at most once per sessionId.
 */
export function trackPurchase({ sessionId, value, currency, seats, userData = {} }: PurchaseParams): boolean {
  const id = String(sessionId || "").trim();
  if (!id) return false;
  if (!claimPurchaseEventOnce(id)) return false;

  const resolvedCurrency = String(currency || "MYR").toUpperCase();
  const qty = Math.max(1, Number(seats) || 1);
  const unitPrice = qty > 0 ? Math.round((value / qty) * 100) / 100 : value;

  pushDataLayer(
    "Purchase",
    id,
    {
      transaction_id: id,
      value,
      currency: resolvedCurrency,
      content_name: GAICC_CONTENT_NAME,
      content_category: GAICC_CONTENT_CATEGORY,
      num_items: qty,
      ecommerce: {
        transaction_id: id,
        value,
        currency: resolvedCurrency,
        items: [
          {
            item_id: GAICC_ITEM_ID,
            item_name: GAICC_CONTENT_NAME,
            price: unitPrice,
            quantity: qty,
          },
        ],
      },
    },
    userData,
  );
  return true;
}
