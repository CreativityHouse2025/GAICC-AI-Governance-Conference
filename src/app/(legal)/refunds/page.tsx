import Link from "next/link";
import { event } from "@/content/event";
import { ContactLine, Fill, LegalPage, legalMetadata } from "../LegalPage";

export const metadata = legalMetadata(
  "Refund policy",
  `Cancellations, refunds and name changes for the ${event.organiser} ${event.name} ${event.year}.`,
);

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund policy"
      intro="What happens if you can't attend, want to send someone else, or the event changes."
    >
      <h2>Sending someone else</h2>
      <p>
        If you can no longer attend, you can usually transfer your seat to a colleague at no cost. Email us their name and
        email before the event. <Fill todo="whether name changes are free, and the last date for them" />
      </p>

      <h2>If you cancel</h2>
      <p>
        <Fill todo="the refund rules, for example a full refund up to a set date, a partial refund after that, and no refund in the final days before the event" />
      </p>
      <p>To cancel, email us with your Registration ID. We confirm every cancellation by email.</p>

      <h2>If the event is cancelled or postponed</h2>
      <p>
        If {event.organiser} cancels the event, you get a full refund. If it is postponed, your ticket stays valid for the new
        date, or you can ask for a full refund instead. <Fill todo="GAICC to confirm" />
      </p>

      <h2>How refunds are paid</h2>
      <ul>
        <li>Refunds go back to the card or account you paid with, through Stripe.</li>
        <li>They usually appear within 5 to 10 business days, depending on your bank.</li>
        <li>
          <Fill todo="whether the payment processing fee is deducted from refunds" />
        </li>
      </ul>

      <h2>HRD Corp registrations</h2>
      <p>
        Nothing is paid on this site for HRD Corp registrations, so there is nothing to refund here. Changes and cancellations
        follow HRD Corp&rsquo;s rules for the claim; please contact us and we will help. See also our{" "}
        <Link href="/terms">terms</Link>.
      </p>

      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}
