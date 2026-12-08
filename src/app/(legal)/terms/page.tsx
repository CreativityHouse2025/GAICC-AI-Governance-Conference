import Link from "next/link";
import { event, tickets, venue } from "@/content/event";
import { legal } from "@/content/legal";
import { ContactLine, Fill, LegalPage, legalMetadata } from "../LegalPage";

export const metadata = legalMetadata(
  "Terms of registration",
  `The terms that apply when you register for the ${event.organiser} ${event.name} ${event.year}.`,
);

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of registration"
      intro={`The terms that apply when you book a seat at the ${event.name} ${event.year}. Please read them before you pay.`}
    >
      <h2>The event and who runs it</h2>
      <p>
        The {event.name} {event.year} takes place on {event.dateLong}, {event.timeLabel}, at {venue.name}, {venue.city}. It is
        organised by the {event.organiserFull} ({event.organiser}). Registration and payment on this site are handled by{" "}
        <Fill value={legal.seller} todo="legal company name" />. Creativity House is the conference&rsquo;s media sponsor.
      </p>

      <h2>Booking</h2>
      <ul>
        <li>
          Prices are in Malaysian ringgit ({tickets.currency}) and are shown before you pay. The price is fixed when you start
          checkout. <Fill todo="whether prices include SST" />
        </li>
        <li>One booking covers up to {tickets.maxSeats} seats. For larger groups, contact us.</li>
        <li>
          A paid booking is confirmed once the payment succeeds. Stripe emails your receipt straight away, and{" "}
          {event.organiser} emails the tickets before the event.
        </li>
        <li>Please check that every attendee&rsquo;s name and email are correct, as tickets are issued to them.</li>
      </ul>

      <h2>HRD Corp registrations</h2>
      <p>
        If you register for an HRD Corp claim, nothing is paid on this site. Your seats are confirmed by {event.organiser}{" "}
        once the claim has been arranged with your employer and the training provider.{" "}
        <Fill todo="GAICC to confirm the HRD Corp process, including what happens if the claim is not approved" />
      </p>

      <h2>Changes and refunds</h2>
      <p>
        Cancellations, refunds and name changes are covered by our <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Programme changes</h2>
      <p>
        The programme, speakers and timings may change. If a speaker cannot attend, {event.organiser} will try to arrange a
        suitable replacement. Changes like these are not grounds for a refund.
      </p>

      <h2>At the event</h2>
      <ul>
        <li>Please bring your ticket and a photo ID. Seats are for the named attendee.</li>
        <li>
          The event may be photographed or filmed for {event.organiser}&rsquo;s reporting and promotion.{" "}
          <Fill todo="photography and filming wording from GAICC" />
        </li>
        <li>Attendees are expected to behave respectfully. The organiser may refuse entry to anyone who does not.</li>
      </ul>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, the organiser and <Fill value={legal.seller} todo="legal company name" /> are not liable
        for indirect losses, such as travel or accommodation costs, arising from the event or changes to it. Nothing in these
        terms limits rights you have under Malaysian consumer law.
      </p>

      <h2>Your data</h2>
      <p>
        How we use your details is explained in our <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Malaysia.</p>

      <h2>Contact</h2>
      <ContactLine />
    </LegalPage>
  );
}
