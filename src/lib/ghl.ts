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

/** A GHL API error, with the parsed body so callers can react to specific refusals. */
export class GhlError extends Error {
  constructor(
    readonly path: string,
    readonly status: number,
    readonly body: { message?: string } | null,
    detail: string,
  ) {
    super(`GoHighLevel ${path} failed: ${status} ${detail}`);
  }
}

async function request<T>(cfg: Config, method: "GET" | "POST" | "PUT", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Version: VERSION,
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    const text = await res.text();
    let parsed: GhlError["body"] = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // not JSON; keep the text for the log
    }
    throw new GhlError(path, res.status, parsed, text.slice(0, 300));
  }
  return (await res.json()) as T;
}

const call = <T,>(cfg: Config, path: string, body: unknown) => request<T>(cfg, "POST", path, body);

/**
 * A 400 on a create or update that included a phone. GHL documents that a phone
 * already on another contact fails with 400 and saves nothing, but not the error
 * body, so any 400 is treated as "retry without the phone".
 */
function isBadRequest(err: unknown): boolean {
  return err instanceof GhlError && err.status === 400;
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length > 1 ? { firstName: parts.slice(0, -1).join(" "), lastName: parts.at(-1)! } : { firstName: name, lastName: "" };
}

/**
 * Finds the contact by email only, then updates it or creates a new one.
 *
 * Not /contacts/upsert: in this account it also matches on phone, so a booking
 * whose phone belonged to someone else overwrote that person's name and email,
 * and colleagues sharing an office number collapsed into one contact.
 * If GHL refuses the phone (it rejects a number another contact already has),
 * the contact is saved without it and the number goes into a note, so no other
 * record is touched.
 */
async function upsertContact(cfg: Config, c: ContactInput): Promise<string> {
  const fields = {
    name: c.name,
    ...splitName(c.name),
    email: c.email,
    ...(c.companyName ? { companyName: c.companyName } : {}),
  };
  const phone = c.phone ? { phone: c.phone } : {};

  const q = new URLSearchParams({ locationId: cfg.locationId, email: c.email });
  const found = await request<{ contact: { id: string } | null }>(cfg, "GET", `/contacts/search/duplicate?${q}`);
  const existingId = found.contact?.id;

  let id: string;
  let phoneSkipped = false;
  if (existingId) {
    id = existingId;
    try {
      await request(cfg, "PUT", `/contacts/${id}`, { ...fields, ...phone });
    } catch (err) {
      if (!c.phone || !isBadRequest(err)) throw err;
      await request(cfg, "PUT", `/contacts/${id}`, fields);
      phoneSkipped = true;
    }
  } else {
    const create = (body: object) =>
      call<{ contact: { id: string } }>(cfg, "/contacts/", {
        locationId: cfg.locationId,
        source: "GAICC conference website",
        ...body,
      });
    try {
      id = (await create({ ...fields, ...phone })).contact.id;
    } catch (err) {
      if (!c.phone || !isBadRequest(err)) throw err;
      id = (await create(fields)).contact.id;
      phoneSkipped = true;
    }
  }

  if (phoneSkipped) {
    await call(cfg, `/contacts/${id}/notes`, {
      body: `Phone: ${c.phone}\n(Not saved on the contact: GoHighLevel refused it, usually because another contact already has this number.)`,
    });
  }
  // Added separately so a returning contact keeps the tags it already has.
  await call(cfg, `/contacts/${id}/tags`, { tags: c.tags });
  return id;
}

/**
 * GHL's "Google Sheets: create row" writes values as if typed into the sheet, so
 * a value starting with "=", "+", "-" or "@" is read as a formula: "+60123456789"
 * lost its "+", "+60 12…" became #ERROR!, and form text such as "=IMPORTXML(…)"
 * would run in the sheet. A leading apostrophe makes Sheets store the text as-is
 * (the apostrophe is not shown). Numbers are left alone.
 */
export function sheetSafe(row: Record<string, string | number>): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k, typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v]),
  );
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
        body: JSON.stringify(sheetSafe(row)),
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
