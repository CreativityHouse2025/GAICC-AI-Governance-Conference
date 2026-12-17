"use server";

import { headers } from "next/headers";
import { event, venue } from "@/content/event";
import { TAGS, isGhlConfigured, noteFrom, syncToGhl } from "@/lib/ghl";
import { tierAt } from "@/lib/registration/pricing";
import { referralRepTag } from "@/lib/registration/options";
import { hrdRows, newRegistrationId, payMetadata } from "@/lib/registration/records";
import { validateHrd, validatePay, type FieldErrors } from "@/lib/registration/validate";
import { BASE_PATH } from "@/lib/base-path";
import { siteUrl } from "@/lib/site";
import { getStripe } from "@/lib/stripe";

/**
 * What the form gets back. On success the browser goes to `url` (Stripe Checkout,
 * or our confirmation page for HRD Corp); otherwise it shows the errors.
 */
export type SubmitResult = { ok: true; url: string } | { ok: false; message: string; errors?: FieldErrors };

const TRY_AGAIN = "Something went wrong on our side and nothing was charged. Please try again in a minute.";

/**
 * Where Stripe sends the visitor back to: the address they are actually on (the main domain, the vercel.app
 * address or a branch preview), base path included. Only our own hosts are trusted; anything else falls back
 * to the configured site URL.
 */
async function returnOrigin(): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim().toLowerCase();
  const ours =
    host === new URL(siteUrl).host ||
    host === "www.creativity-house.com" ||
    host === "creativity-house.com" ||
    /^gaicc-ai-governance-conf[a-z0-9-]*\.vercel\.app$/.test(host) ||
    /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  if (!ours) return siteUrl;
  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  return `${local ? "http" : "https"}://${host}${BASE_PATH}`;
}

/** Bots fill every field, people never see this one. */
function isBot(input: unknown): boolean {
  return !!input && typeof input === "object" && !!(input as { website?: unknown }).website;
}

export async function startCheckout(input: unknown): Promise<SubmitResult> {
  const parsed = validatePay(input);
  if (!parsed.ok) return { ok: false, message: "Please check the highlighted fields.", errors: parsed.errors };
  if (isBot(input)) return { ok: false, message: TRY_AGAIN };

  const tier = tierAt(Date.now());
  if (!tier) return { ok: false, message: "Online registration is closed at the moment." };

  const stripe = getStripe();
  if (!stripe) {
    console.error("[checkout] STRIPE_SECRET_KEY is not set");
    return { ok: false, message: "Online payment isn't switched on yet. Please check back soon." };
  }

  const r = parsed.data;
  const id = newRegistrationId();
  const metadata = payMetadata(id, r, tier.id);

  const origin = await returnOrigin();
  try {
    // A customer record lets Checkout open with the email already filled in;
    // the visitor only adds their payment details.
    const customer = await stripe.customers.create({
      name: r.payer.name,
      email: r.payer.email,
      phone: r.payer.phone,
      description: r.payer.company ? `${r.payer.jobTitle}, ${r.payer.company}` : r.payer.jobTitle,
      metadata: { registration_id: id },
    });

    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer: customer.id,
        client_reference_id: id,
        line_items: [
          {
            quantity: r.attendees.length,
            price_data: {
              currency: "myr",
              unit_amount: Math.round(tier.amount * 100),
              product_data: {
                name: `${event.name} ${event.year} · ${tier.label} seat`,
                description: `${event.dateLabel} · ${venue.name}, ${venue.city}`,
              },
            },
          },
        ],
        metadata,
        payment_intent_data: {
          description: `${id} · ${event.name} ${event.year} · ${r.attendees.length} seat${r.attendees.length > 1 ? "s" : ""}`,
          receipt_email: r.payer.email,
          metadata,
        },
        submit_type: "pay",
        locale: "en",
        // Seats are not held, so an abandoned checkout simply lapses.
        expires_at: Math.floor(Date.now() / 1000) + 60 * 60,
        success_url: `${origin}/register/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/register?cancelled=1`,
      },
      { idempotencyKey: `checkout-${id}` },
    );

    if (!session.url) throw new Error("Checkout session has no URL");
    return { ok: true, url: session.url };
  } catch (err) {
    console.error("[checkout] could not start checkout", err);
    return { ok: false, message: TRY_AGAIN };
  }
}

export async function submitHrd(input: unknown): Promise<SubmitResult> {
  const parsed = validateHrd(input);
  if (!parsed.ok) return { ok: false, message: "Please check the highlighted fields.", errors: parsed.errors };
  if (isBot(input)) return { ok: false, message: TRY_AGAIN };
  // In production without the CRM connected, say so plainly instead of a "try again" error.
  if (process.env.NODE_ENV === "production" && !isGhlConfigured()) {
    return { ok: false, message: "HRD Corp registration isn't switched on yet. Please check back soon." };
  }

  const r = parsed.data;
  const id = newRegistrationId();
  const rows = hrdRows(id, r, new Date());
  // The representative's tag goes on the two people sales deal with, not on every participant.
  const repTag = referralRepTag(r.referral.source);
  const leadTags = [TAGS.event, TAGS.hrd, ...(repTag ? [repTag] : [])];
  const note = noteFrom(`HRD Corp registration ${id}`, {
    ...rows[0],
    "Participant Full Name": "",
    "Participant Email": "",
    "Participant Phone": "",
    Participants: r.participants.map((p) => `${p.name} <${p.email}> ${p.phone}`).join("; "),
  });

  try {
    await syncToGhl({
      label: `HRD Corp registration ${id}`,
      contacts: [
        { name: r.hr.name, email: r.hr.email, phone: r.hr.phone, companyName: r.company.legalName, tags: leadTags, note },
        {
          name: r.registrant.name,
          email: r.registrant.email,
          phone: r.registrant.phone,
          companyName: r.company.legalName,
          tags: leadTags,
          note,
        },
        ...r.participants.map((p) => ({
          name: p.name,
          email: p.email,
          phone: p.phone,
          companyName: r.company.legalName,
          tags: [TAGS.event, TAGS.hrd, TAGS.attendee],
        })),
      ],
      rows: rows.map((row) => ({ type: "hrd_registration", ...row })),
    });
  } catch (err) {
    console.error("[hrd] could not send registration", id, err);
    return { ok: false, message: "We couldn't send your registration just now. Please try again in a minute." };
  }

  return { ok: true, url: `${BASE_PATH}/register/received?ref=${encodeURIComponent(id)}` };
}
