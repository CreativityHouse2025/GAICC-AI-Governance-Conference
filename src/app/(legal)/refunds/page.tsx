import Link from "next/link";
import { event } from "@/content/event";
import { legal } from "@/content/legal";
import { ContactLine, LegalPage, legalMetadata } from "../LegalPage";

export const metadata = legalMetadata(
  "Refund policy",
  `Cancellations, refunds and ticket transfers for the ${event.organiser} ${event.name} ${event.year}.`,
  "/refunds",
);

// These rules follow GAICC's own conference terms (hub.gaicc.org/events/ai-governance-conference/terms),
// so a ticket has the same conditions wherever it was bought.

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro="What happens if you can't attend, want to send someone else, or the event changes."
    >
      <h2>If you cancel</h2>
      <ul>
        <li>
          You can get a refund if you cancel <strong>at least 30 days before the event</strong>, that is by 25 December
          2026.
        </li>
        <li>After that, tickets can no longer be refunded, but you can transfer yours to someone else (see below).</li>
        <li>Send your request by email with your Registration ID. We confirm every cancellation in writing.</li>
      </ul>

      <h2>Sending someone else</h2>
      <p>
        If you can no longer attend, your ticket can go to another person. Email us their name and email{" "}
        <strong>at least 7 days before the event</strong> (by 17 January 2027) so the attendee list can be updated. Group
        bookings can change delegate names the same way.
      </p>

      <h2>If the event changes</h2>
      <ul>
        <li>
          If something outside the organiser&rsquo;s control affects the conference, such as severe weather, public health
          orders or a venue closure, it may be postponed, moved to another venue or held online. Your ticket stays valid.
        </li>
        <li>If you can&rsquo;t make a new date, you can ask for a refund within 14 days of the announcement.</li>
        <li>If the conference is cancelled and not held later, you get back the price you paid.</li>
        <li>Travel, accommodation and other costs are not covered, so we recommend travel insurance.</li>
        <li>Changes to the programme or speakers are not a reason for a refund.</li>
      </ul>

      <h2>How refunds are paid</h2>
      <ul>
        <li>Approved refunds go back to the card or account you paid with, through Stripe.</li>
        <li>They usually appear within 5 to 10 business days, depending on your bank.</li>
        <li>Payments on this site are taken by {legal.seller}, so it processes approved refunds.</li>
      </ul>

      <h2>HRD Corp registrations</h2>
      <p>
        Nothing is paid on this site for HRD Corp registrations, so there is nothing to refund here. If HRD Corp does not
        approve the funding, your organisation remains responsible for paying the fee before the conference. See our{" "}
        <Link href="/terms">terms</Link>.
      </p>

      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}
