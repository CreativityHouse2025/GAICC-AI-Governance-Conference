import "server-only";

/**
 * GoHighLevel (LeadConnector API v2). Every registration becomes a contact with
 * tags and a note that lists the booking line by line. When
 * GHL_INBOUND_WEBHOOK_URL is set, each sheet row is also posted there as flat
 * JSON whose keys are the sheet's column headers, so a GHL workflow ("Inbound
 * Webhook" trigger, "Google Sheets: create row" action) can write the row
 * without any custom fields.
 *
 * Without GHL_API_TOKEN outside production, nothing is sent: the payload is
 * logged instead, so the forms can be tried locally.
 */

const BASE = "https://services.leadconnectorhq.com";
const VERSION = "2021-07-28";

export const TAGS = {
  event: "gaicc-aigc-2027",
  paid: "gaicc-aigc-2027-paid",
  refunded: "gaicc-aigc-2027-refunded",
  attendee: "gaicc-aigc-2027-attendee",
  hrd: "gaicc-aigc-2027-hrd",
} as const;

export type ContactInput = {
  name: string;
  email: string;
  phone?: string;
  companyName?: string;
  tags: string[];
};

export type Sync = {
  /** A short line for the log, e.g. "payment CH-GAICC-7KQ4MZ". */
  label: string;
  contacts: (ContactInput & { note?: string })[];
  /** Flat sheet rows for the inbound webhook. */
  rows: Record<string, string | number>[];
};

type Config = { token: string; locationId: string; webhookUrl?: string };

function config(): Config | null {
  const token = process.env.GHL_API_TOKEN;
  const locationId = process.env.GHL_LOCATION_ID;
  if (!token || !locationId) return null;
  return { token, locationId, webhookUrl: process.env.GHL_INBOUND_WEBHOOK_URL || undefined };
}

export function isGhlConfigured(): boolean {
  return config() !== null;
}

async function call<T>(cfg: Config, path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Version: VERSION,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`GoHighLevel ${path} failed: ${res.status} ${detail}`);
  }
  return (await res.json()) as T;
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? { firstName: parts.slice(0, -1).join(" "), lastName: parts.at(-1)! } : { firstName: name, lastName: "" };
}

async function upsertContact(cfg: Config, c: ContactInput): Promise<string> {
  const { contact } = await call<{ contact: { id: string } }>(cfg, "/contacts/upsert", {
    locationId: cfg.locationId,
    name: c.name,
    ...splitName(c.name),
    email: c.email,
    ...(c.phone ? { phone: c.phone } : {}),
    ...(c.companyName ? { companyName: c.companyName } : {}),
    source: "GAICC conference website",
  });
  // Added separately: on an existing contact, tags sent with the upsert would
  // replace the ones GHL already has.
  await call(cfg, `/contacts/${contact.id}/tags`, { tags: c.tags });
  return contact.id;
}

/** Sends a registration to GoHighLevel. Throws if any call fails, so the caller can retry. */
export async function syncToGhl(sync: Sync): Promise<void> {
  const cfg = config();
  if (!cfg) {
    if (process.env.NODE_ENV === "production") throw new Error("GHL_API_TOKEN or GHL_LOCATION_ID is not set");
    console.info(`[ghl] not configured, would send ${sync.label}:\n${JSON.stringify(sync, null, 2)}`);
    return;
  }

  // Same email twice in one booking (payer attending, say): one contact, all tags.
  const byEmail = new Map<string, ContactInput & { note?: string }>();
  for (const c of sync.contacts) {
    const prev = byEmail.get(c.email);
    byEmail.set(
      c.email,
      prev ? { ...prev, ...c, tags: [...new Set([...prev.tags, ...c.tags])], note: prev.note ?? c.note } : c,
    );
  }

  for (const c of byEmail.values()) {
    const id = await upsertContact(cfg, c);
    if (c.note) await call(cfg, `/contacts/${id}/notes`, { body: c.note });
  }

  if (cfg.webhookUrl) {
    for (const row of sync.rows) {
      const res = await fetch(cfg.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(row),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`GoHighLevel inbound webhook failed: ${res.status}`);
    }
  }
}

/** "Label: value" lines for a GHL note, skipping empty values. */
export function noteFrom(title: string, row: Record<string, string | number>): string {
  const lines = Object.entries(row)
    .filter(([, v]) => v !== "" && v !== undefined)
    .map(([k, v]) => `${k}: ${v}`);
  return [title, "", ...lines].join("\n");
}
