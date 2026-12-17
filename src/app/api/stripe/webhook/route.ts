import type Stripe from "stripe";
import { TAGS, noteFrom, syncToGhl } from "@/lib/ghl";
import { referralLabel, referralRepTag } from "@/lib/registration/options";
import { attendeesFromMetadata, sheetDate, type StripeSheetRow } from "@/lib/registration/records";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe calls this after a payment or refund. We check the signature, rebuild
 * the booking from the Checkout metadata, and send it to GoHighLevel.
 *
 * Stripe may deliver the same event more than once. After a successful send we
 * stamp the PaymentIntent's metadata (ghl_synced / ghl_refund_synced) and skip
 * any event that finds the stamp, so a booking reaches GHL once. If GHL fails we
 * answer 500 and Stripe retries for up to three days.
 *
 * Events to enable on the endpoint: checkout.session.completed,
 * checkout.session.async_payment_succeeded, charge.refunded.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    console.error("[webhook] STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET is not set");
    return new Response("Not configured", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  let evt: Stripe.Event;
  try {
    evt = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  try {
    switch (evt.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await onPaid(stripe, evt.data.object);
        break;
      case "charge.refunded":
        await onRefunded(stripe, evt.data.object);
        break;
    }
  } catch (err) {
    console.error(`[webhook] ${evt.type} ${evt.id} failed`, err);
    return new Response("Handler failed", { status: 500 });
  }
  return new Response("ok");
}

function paymentMethodLabel(charge: Stripe.Charge | null): string {
  const d = charge?.payment_method_details;
  if (!d) return "";
  // Brand only: the sheet must never hold card numbers, not even the last four digits.
  if (d.type === "card" && d.card) return `Card (${d.card.brand})`;
  if (d.type === "fpx" && d.fpx) return `FPX (${d.fpx.bank})`;
  if (d.type === "grabpay") return "GrabPay";
  return d.type;
}

async function onPaid(stripe: Stripe, s: Stripe.Checkout.Session) {
  // FPX and other bank payments can finish later; that arrives as async_payment_succeeded.
  if (s.payment_status !== "paid") return;
  const meta = s.metadata ?? {};
  if (!meta.registration_id) return; // A payment that did not come from our form.

  const session = await stripe.checkout.sessions.retrieve(s.id, { expand: ["payment_intent.latest_charge"] });
  const pi = session.payment_intent as Stripe.PaymentIntent | null;
  if (!pi) throw new Error(`Session ${s.id} has no PaymentIntent`);
  if (pi.metadata.ghl_synced) return;

  const charge = (pi.latest_charge as Stripe.Charge | null) ?? null;
  const attendees = attendeesFromMetadata(meta);
  const row: StripeSheetRow = {
    "Creativity House Registration ID": meta.registration_id,
    "Submission Date/Time": sheetDate(session.created * 1000),
    "Payer Full Name": meta.payer_name,
    "Payer Email": meta.payer_email,
    "Payer Phone": meta.payer_phone,
    "Company Name": meta.company ?? "",
    "Payer Job Title": meta.payer_job_title,
    "Registration Type": meta.registration_type,
    "Number of Seats": Number(meta.seats) || attendees.length,
    "Attendee Full Name(s)": attendees.map((a) => a.name).join(", "),
    "Attendee Email(s)": attendees.map((a) => a.email).join(", "),
    "Payment Method": paymentMethodLabel(charge),
    "Payment Status": "Paid",
    "Amount Paid": (session.amount_total ?? 0) / 100,
    Currency: (session.currency ?? "myr").toUpperCase(),
    "Payment Date": sheetDate((charge?.created ?? session.created) * 1000),
    "Stripe Payment/Transaction ID": pi.id,
    "Payment Receipt URL": charge?.receipt_url ?? "",
    "Ticket/Confirmation Status": "Not Issued",
    "Internal Notes": "",
    // Empty for checkouts started before the question was added.
    "Referral Source": referralLabel(meta.referral_source ?? "", meta.referral_other ?? ""),
  };
  const repTag = referralRepTag(meta.referral_source ?? "");

  await syncToGhl({
    label: `payment ${meta.registration_id}`,
    contacts: [
      {
        name: meta.payer_name,
        email: meta.payer_email,
        phone: meta.payer_phone,
        companyName: meta.company || undefined,
        tags: [TAGS.event, TAGS.paid, ...(repTag ? [repTag] : [])],
        note: noteFrom(`Paid registration ${meta.registration_id}`, row),
      },
      ...attendees
        .filter((a) => a.email)
        .map((a) => ({ name: a.name, email: a.email, companyName: meta.company || undefined, tags: [TAGS.event, TAGS.attendee] })),
    ],
    rows: [{ type: "stripe_payment", ...row }],
  });

  await stripe.paymentIntents.update(pi.id, { metadata: { ghl_synced: new Date().toISOString() } });
}

async function onRefunded(stripe: Stripe, charge: Stripe.Charge) {
  const piId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!piId) return;
  const pi = await stripe.paymentIntents.retrieve(piId);
  const id = pi.metadata.registration_id;
  if (!id) return;
  // Stamp with the refunded total, so a second, later partial refund still goes through.
  if (pi.metadata.ghl_refund_synced === String(charge.amount_refunded)) return;

  const status = charge.amount_refunded >= charge.amount ? "Refunded" : "Partially Refunded";
  const row = {
    type: "stripe_refund",
    "Creativity House Registration ID": id,
    "Payment Status": status,
    "Amount Refunded": charge.amount_refunded / 100,
    Currency: charge.currency.toUpperCase(),
    "Stripe Payment/Transaction ID": pi.id,
    "Refund Date": sheetDate(Date.now()),
  };

  await syncToGhl({
    label: `refund ${id}`,
    contacts: [
      {
        name: pi.metadata.payer_name,
        email: pi.metadata.payer_email,
        tags: [TAGS.refunded],
        note: noteFrom(`${status} ${id}`, row),
      },
    ],
    rows: [row],
  });

  await stripe.paymentIntents.update(pi.id, { metadata: { ghl_refund_synced: String(charge.amount_refunded) } });
}
