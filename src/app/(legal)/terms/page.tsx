import Link from "next/link";
import { GAICC_EVENT_URL, event, tickets, venue } from "@/content/event";
import { legal } from "@/content/legal";
import { ContactLine, Fill, LegalPage, legalMetadata } from "../LegalPage";

export const metadata = legalMetadata(
  "Terms of registration",
  `The terms that apply when you register for the ${event.organiser} ${event.name} ${event.year}.`,
  "/terms",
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
          Prices are per seat in Malaysian ringgit ({tickets.currency}): early bird {tickets.currency} {tickets.tiers[0].amount}{" "}
          for bookings made by 24 December 2026, and standard {tickets.currency} {tickets.tiers[1].amount} from 25 December
          2026. The price is fixed when you start checkout, and the amount shown there is the total you pay.
        </li>
        <li>
          One booking covers up to {tickets.maxSeats} seats. For a group of 5 or more from one organisation, contact{" "}
          {event.organiser} at <a href="mailto:support@gaicc.org">support@gaicc.org</a> about the group rate.
        </li>
        <li>
          GAICC&rsquo;s member rate is booked on{" "}
          <a href={GAICC_EVENT_URL} target="_blank" rel="noopener noreferrer">
            GAICC&rsquo;s conference page
          </a>
          , where membership is checked.
        </li>
        <li>Each ticket admits one person and may not be resold for profit.</li>
        <li>If a ticket is sold at an obviously wrong price because of a pricing error, the booking may be cancelled and fully refunded.</li>
        <li>
          A paid booking is confirmed once the payment succeeds. Stripe emails your receipt straight away, and{" "}
          {event.organiser} emails the tickets before the event.
        </li>
        <li>Please check that every attendee&rsquo;s name and email are correct, as tickets are issued to them.</li>
      </ul>

      <h2>HRD Corp registrations</h2>
      <p>
        If you register for an HRD Corp claim, nothing is paid on this site. Your seats are confirmed by {event.organiser}{" "}
        once the claim has been arranged with your employer and the training provider. Registering does not guarantee that
        HRD Corp will approve the funding, so please check with your HR team first. If funding is not approved, your
        organisation remains responsible for paying the fee before the conference.
      </p>

      <h2>Changes and refunds</h2>
      <p>
        Cancellations, refunds and name changes are covered by our <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Programme changes</h2>
      <p>
        The programme, speakers and session times may change, and changes are published on the event page. A change to
        the programme is not a reason for a refund.
      </p>

      <h2>At the event</h2>
      <ul>
        <li>Attendees must be 18 or older.</li>
        <li>Please bring your ticket confirmation and a photo ID. Entry may be refused if the booking can&rsquo;t be confirmed.</li>
        <li>
          Photos and video are taken during the conference. How {event.organiser} uses them is explained in{" "}
          <a href={`${GAICC_EVENT_URL}/privacy`} target="_blank" rel="noopener noreferrer">
            {event.organiser}&rsquo;s privacy policy
          </a>
          .
        </li>
        <li>
          Attendees are expected to treat others with respect and follow the venue&rsquo;s rules. Anyone abusive, disruptive
          or unsafe may be refused entry or removed without a refund.
        </li>
        <li>Food may contain allergens. Please tell venue staff about dietary needs or serious allergies.</li>
      </ul>

      <h2>Sessions and materials</h2>
      <p>
        Sessions are for general information and education, not legal, financial or professional advice. Speakers&rsquo;
        views are their own. Presentations and recordings belong to {event.organiser} or the speakers and may not be recorded,
        copied or shared without written permission.
      </p>

      <h2>Liability</h2>
      <p>
        To the extent the law allows, the organiser and <Fill value={legal.seller} todo="legal company name" /> are not liable
        for indirect losses, such as travel or accommodation costs or lost income, and total liability is limited to the price
        you paid for your ticket. Nothing in these terms limits your rights under Malaysia&rsquo;s Consumer Protection Act
        1999.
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
