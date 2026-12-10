import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { event, venue } from "@/content/event";
import { formatMoney } from "@/lib/registration/pricing";
import { getStripe } from "@/lib/stripe";
import { ClearDraft } from "../ClearDraft";
import { TrackPurchase } from "./TrackPurchase";

export const metadata: Metadata = {
  title: `Payment received · ${event.organiser} ${event.name} ${event.year}`,
  robots: { index: false },
};

/** Stripe Checkout sends the visitor here after paying, with the session ID in the URL. */
export default function SuccessPage({ searchParams }: PageProps<"/register/success">) {
  return (
    <main id="main" className="wrap reg-done">
      <Suspense fallback={<div className="reg-card reg-done-card" aria-busy="true" />}>
        <Receipt searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Receipt({ searchParams }: Pick<PageProps<"/register/success">, "searchParams">) {
  const { session_id } = await searchParams;
  const stripe = getStripe();
  const session =
    stripe && typeof session_id === "string" && session_id.startsWith("cs_")
      ? await stripe.checkout.sessions.retrieve(session_id).catch(() => null)
      : null;

  if (!session || !session.metadata?.registration_id) {
    return (
      <div className="reg-card reg-done-card">
        <h1>We couldn&rsquo;t find that booking</h1>
        <p>
          If you completed a payment, your receipt from Stripe is in your inbox and {event.organiser} will email your ticket. If
          not, you can <Link href="/register">start again</Link>.
        </p>
      </div>
    );
  }

  const paid = session.payment_status === "paid";
  const meta = session.metadata;
  const seats = Number(meta.seats) || 1;

  return (
    <div className="reg-card reg-done-card">
      <ClearDraft />
      {paid ? (
        <TrackPurchase
          sessionId={session.id}
          value={(session.amount_total ?? 0) / 100}
          currency={(session.currency ?? "myr").toUpperCase()}
          seats={seats}
          userData={{
            email: session.customer_details?.email || meta.payer_email || "",
            phone: session.customer_details?.phone || meta.payer_phone || "",
            country: session.customer_details?.address?.country || "",
            name: session.customer_details?.name || meta.payer_name || "",
          }}
        />
      ) : null}
      <p className="label">{paid ? "Payment received" : "Payment processing"}</p>
      <h1>{paid ? "You're registered" : "Almost there"}</h1>
      <p>
        {paid
          ? `Thank you, ${meta.payer_name}. Stripe has emailed your receipt to ${meta.payer_email}. ${event.organiser} will email the ${seats > 1 ? "tickets" : "ticket"} before the event.`
          : `Your bank is still confirming the payment. We'll email ${meta.payer_email} as soon as it clears; there's no need to pay again.`}
      </p>
      <dl className="reg-total">
        <div>
          <dt>Registration ID</dt>
          <dd>{meta.registration_id}</dd>
        </div>
        <div>
          <dt>Seats</dt>
          <dd>{seats}</dd>
        </div>
        {session.amount_total !== null ? (
          <div className="sum">
            <dt>{paid ? "Paid" : "Amount"}</dt>
            <dd>{formatMoney(session.amount_total / 100)}</dd>
          </div>
        ) : null}
      </dl>
      <p className="reg-help">
        {event.dateLong} · {event.timeLabel} · {venue.name}, {venue.city}
      </p>
      <Link className="btn btn-primary" href="/">
        Back to the event page
      </Link>
    </div>
  );
}
